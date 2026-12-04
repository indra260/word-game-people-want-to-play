// The Chainspell round: one state object, stepped by wall-clock dt in live play and by
// fixed steps in screenshot mode, so a seeded run always replays the same way.
import {
  COMBO_MAX, COMBO_STEP, COMBO_WINDOW_SECONDS, MAX_WORD_LEN, MIN_WORD_LEN,
  MIRROR_BONUS, MIRROR_TIME, POINTS_PER_LETTER, RARE_BONUS, ROUND_SECONDS,
  SKIP_COST_SECONDS, SPELL_LOG_MAX, TIME_PER_WORD,
} from './config.js';
import { candidates, isWord, rejectReason } from './dictionary.js';
import { STARTERS } from './words.js';
import { mulberry32, pick } from './random.js';

export const SCREEN_TITLE = 'title';
export const SCREEN_PLAY = 'play';
export const SCREEN_END = 'end';

/** Rank titles for the end screen, by final score. */
export function rankFor(score) {
  if (score >= 2500) return 'Chain Legend';
  if (score >= 1500) return 'Word Wizard';
  if (score >= 900) return 'Letter Lord';
  if (score >= 450) return 'Chain Apprentice';
  if (score >= 150) return 'Word Wanderer';
  return 'First Link';
}

export class Engine {
  constructor(seed) {
    this.seed = seed;
    this.rng = mulberry32(seed);
    this.screen = SCREEN_TITLE;
    this.best = 0;
    this.reset();
  }

  reset() {
    this.chain = [];
    this.used = new Set();
    this.score = 0;
    this.combo = 0;
    this.bestCombo = 0;
    this.timeLeft = ROUND_SECONDS;
    this.elapsed = 0;
    this.timeBonus = 0;
    this.message = 'Chain a word to begin!';
    this.messageKind = 'info';
    this.hint = null;
    this.startWord = null;
    this.longestWord = null;
    this.mirrorWords = new Set(); // words the player cast as Mirror Spells
    this.mirrorCount = 0;
    this.spellLog = [];           // last few scoring events, newest first
  }

  /** The letter the next word must start with (null on the title screen). */
  requiredLetter() {
    if (this.chain.length === 0) return null;
    return this.chain[this.chain.length - 1].slice(-1);
  }

  /** Points for `word` at the current combo (combo already incremented). */
  pointsFor(word) {
    let base = word.length * POINTS_PER_LETTER;
    for (const ch of word) base += RARE_BONUS[ch] ?? 0;
    const mult = Math.min(1 + COMBO_STEP * Math.max(0, this.combo - 1), COMBO_MAX);
    return Math.round(base * mult);
  }

  /** Start a fresh round with a seeded start word. */
  startRound() {
    this.reset();
    this.startWord = pick(this.rng, STARTERS);
    this.chain.push(this.startWord);
    this.used.add(this.startWord);
    this.screen = SCREEN_PLAY;
    this.message = `The chain opens with “${this.startWord.toUpperCase()}”. Your word starts with “${this.requiredLetter().toUpperCase()}”.`;
    this.messageKind = 'info';
  }

  /** Advance the clock by `dt` seconds; ends the round at zero. */
  tick(dt) {
    if (this.screen !== SCREEN_PLAY) return;
    this.elapsed += dt;
    this.timeLeft -= dt;
    if (this.timeLeft <= 0) {
      this.timeLeft = 0;
      this.screen = SCREEN_END;
      if (this.score > this.best) this.best = this.score;
    }
  }

  /** Submit `raw` as the next chain word. Returns true when accepted. */
  submit(raw) {
    if (this.screen !== SCREEN_PLAY) return false;
    const word = raw.trim().toLowerCase();
    const required = this.requiredLetter();
    const reason = rejectReason(word, required, this.used);
    if (reason !== null) {
      this.combo = 0;
      this.hint = null;
      this.message = reason;
      this.messageKind = 'bad';
      return false;
    }
    // Fast answers keep the combo alive; a slow one starts it over.
    const sinceLast = this.elapsed - (this.lastWordAt ?? 0);
    this.combo = this.chain.length > 1 && sinceLast <= COMBO_WINDOW_SECONDS ? this.combo + 1 : 1;
    this.bestCombo = Math.max(this.bestCombo, this.combo);
    // A Mirror Spell: the word starts and ends with the same letter. It pays a
    // flat +100 on top of the combo points and banks +8s of clock instead of +4s.
    const isMirror = word.length > 1 && word[0] === word[word.length - 1];
    let gained = this.pointsFor(word);
    const timeGain = TIME_PER_WORD + (isMirror ? MIRROR_TIME : 0);
    if (isMirror) {
      gained += MIRROR_BONUS;
      this.mirrorWords.add(word);
      this.mirrorCount += 1;
    }
    this.score += gained;
    this.chain.push(word);
    this.used.add(word);
    this.lastWordAt = this.elapsed;
    if (!this.longestWord || word.length > this.longestWord.length) this.longestWord = word;
    const added = Math.min(timeGain, ROUND_SECONDS - this.timeLeft);
    this.timeLeft = Math.min(ROUND_SECONDS, this.timeLeft + timeGain);
    this.timeBonus += added;
    this.hint = null;
    const mult = Math.min(1 + COMBO_STEP * (this.combo - 1), COMBO_MAX);
    this.message = isMirror
      ? `✦ MIRROR SPELL! +${gained} — “${word.toUpperCase()}”! Combo ×${mult}${added > 0 ? `, +${added}s` : ''}`
      : `+${gained} — “${word.toUpperCase()}”! Combo ×${mult}${added > 0 ? `, +${added}s` : ''}`;
    this.messageKind = isMirror ? 'mirror' : 'good';
    this.spellLog.unshift(this.message);
    if (this.spellLog.length > SPELL_LOG_MAX) this.spellLog.length = SPELL_LOG_MAX;
    return true;
  }

  /** Reveal one valid next word; costs the combo. Returns the hint or null. */
  useHint() {
    if (this.screen !== SCREEN_PLAY) return null;
    const options = candidates(this.requiredLetter(), this.used);
    const word = pick(this.rng, options);
    if (word === null) {
      this.message = 'No word left from this letter — hit Skip for a fresh chain.';
      this.messageKind = 'bad';
      return null;
    }
    this.combo = 0;
    this.hint = word;
    this.message = `Hint: try “${word.toUpperCase()}” — but the combo resets.`;
    this.messageKind = 'info';
    return word;
  }

  /** Abandon the chain for a fresh start word; costs time and the combo. */
  skip() {
    if (this.screen !== SCREEN_PLAY) return false;
    this.combo = 0;
    this.hint = null;
    this.timeLeft = Math.max(0, this.timeLeft - SKIP_COST_SECONDS);
    const fresh = pick(this.rng, STARTERS.filter((w) => !this.used.has(w)));
    this.chain.push(fresh);
    this.used.add(fresh);
    this.message = `Fresh chain from “${fresh.toUpperCase()}” (−${SKIP_COST_SECONDS}s).`;
    this.messageKind = 'info';
    if (this.timeLeft <= 0) {
      this.timeLeft = 0;
      this.screen = SCREEN_END;
      if (this.score > this.best) this.best = this.score;
    }
    return true;
  }

  quitToTitle() {
    this.screen = SCREEN_TITLE;
    this.reset();
  }

  /** The autopilot's move: the first candidate word, or null when stuck. */
  autopilotWord() {
    const options = candidates(this.requiredLetter(), this.used);
    return pick(this.rng, options);
  }

  /** Snapshot for the end screen. */
  summary() {
    return {
      score: this.score,
      words: this.chain.length - 1,
      longest: this.longestWord,
      bestCombo: this.bestCombo,
      mirrors: this.mirrorCount,
      timeBonus: this.timeBonus,
      rank: rankFor(this.score),
      chain: [...this.chain],
    };
  }
}

// Re-exported for tests and the screenshot pilot.
export { isWord, MIN_WORD_LEN, MAX_WORD_LEN };
