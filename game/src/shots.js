// The screenshot scenes behind ?shot=start|play|end. Each one plays the real rules
// forward from a fresh engine for a fixed script, so the frame is what a short game
// really looks like and the same seed always gives the same frame.
import { SCREEN_END, SCREEN_PLAY, SCREEN_TITLE } from './engine.js';
import { candidates } from './dictionary.js';

const START_WORDS = 0;      // title scene: no round yet, the how-to is the star
const PLAY_WORDS = 10;      // mid-round: a healthy chain, combo climbing, clock ticking
const PLAY_SECONDS_PER_WORD = 5.5; // answers just inside the 6s combo window: combo alive, clock draining
const END_SECONDS_STEP = 0.25;     // end scene: fast-forward the clock to zero
// Steps where the staged player deliberately hunts a Mirror Spell (a word that
// starts and ends with the same letter), so the twist is visible in the frame:
// the play scene ends on one (its feedback line reads MIRROR SPELL), and the end
// scene lands one late enough to sit in the last-12 tail the end screen shows.
const PLAY_MIRROR_STEPS = [3, 9];
const END_MIRROR_STEPS = [5, 15, 35];

/** A legal mirror word for the required letter, or null when none is left. */
function mirrorWord(engine) {
  const letter = engine.requiredLetter();
  if (letter === null) return null;
  const options = candidates(letter, engine.used)
    .filter((word) => word[0] === word[word.length - 1]);
  if (options.length === 0) return null;
  return options[Math.floor(engine.rng() * options.length)];
}

/**
 * Set `engine` to the named scene (start, play or end; any other name is start) and
 * return the screen to show. The autopilot only ever submits words the engine itself
 * accepts, so every chip on screen is a real, legal chain word.
 */
export function stageShot(name, engine) {
  if (name === 'play' || name === 'end') {
    engine.startRound();
    const target = name === 'play' ? PLAY_WORDS : 40;
    const mirrorSteps = name === 'play' ? PLAY_MIRROR_STEPS : END_MIRROR_STEPS;
    for (let n = 0; n < target; n += 1) {
      // On a mirror step the staged player plays a Mirror Spell when one exists
      // for the required letter — a legal move any real player can make.
      const word = mirrorSteps.includes(n) ? (mirrorWord(engine) ?? engine.autopilotWord()) : engine.autopilotWord();
      if (word === null) break;
      engine.tick(PLAY_SECONDS_PER_WORD);
      if (engine.screen !== SCREEN_PLAY) break;
      engine.submit(word);
      if (engine.screen !== SCREEN_PLAY) break;
    }
    if (name === 'play') return { screen: SCREEN_PLAY };
    // End scene: let the clock run out from wherever the chain stopped.
    let guard = 0;
    while (engine.screen === SCREEN_PLAY && guard < 2000) {
      engine.tick(END_SECONDS_STEP);
      guard += 1;
    }
    return { screen: SCREEN_END };
  }
  engine.quitToTitle();
  return { screen: SCREEN_TITLE };
}
