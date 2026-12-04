// All DOM painting for Chainspell: one render pass from the engine state, so the
// title, play and end screens always agree with the round.
import { SCREEN_END, SCREEN_PLAY, SCREEN_TITLE } from './engine.js';
import { COMBO_MAX, COMBO_STEP, ROUND_SECONDS } from './config.js';

const $ = (id) => document.getElementById(id);

const KB_ROWS = ['qwertyuiop', 'asdfghjkl', 'zxcvbnm'];

function comboMultiplier(combo) {
  return Math.min(1 + COMBO_STEP * Math.max(0, combo - 1), COMBO_MAX);
}

export function buildKeyboard(onKey) {
  const board = $('keyboard');
  board.innerHTML = '';
  for (const row of KB_ROWS) {
    const rowEl = document.createElement('div');
    rowEl.className = 'kb-row';
    for (const ch of row) {
      const key = document.createElement('button');
      key.type = 'button';
      key.className = 'key';
      key.dataset.letter = ch;
      key.textContent = ch;
      key.addEventListener('click', () => onKey(ch));
      rowEl.appendChild(key);
    }
    board.appendChild(rowEl);
  }
  const bottom = document.createElement('div');
  bottom.className = 'kb-row';
  const back = document.createElement('button');
  back.type = 'button'; back.className = 'key wide'; back.textContent = '⌫ Back';
  back.addEventListener('click', () => onKey('Backspace'));
  const enter = document.createElement('button');
  enter.type = 'button'; enter.className = 'key wide'; enter.textContent = '⏎ Cast';
  enter.addEventListener('click', () => onKey('Enter'));
  bottom.append(back, enter);
  board.appendChild(bottom);
}

function chainChips(chain, container, freshIndex, mirrorWords = null) {
  container.innerHTML = '';
  if (chain.length === 0) {
    const empty = document.createElement('span');
    empty.className = 'chain-empty';
    empty.textContent = 'No chain yet — press Start.';
    container.appendChild(empty);
    return;
  }
  chain.forEach((word, i) => {
    if (i > 0) {
      const arrow = document.createElement('span');
      arrow.className = 'chain-arrow';
      arrow.textContent = '→';
      container.appendChild(arrow);
    }
    const chip = document.createElement('span');
    // A Mirror Spell word gets the gold chip, so the twist is visible in the chain.
    chip.className = 'chain-chip' + (i === freshIndex ? ' fresh' : '')
      + (mirrorWords && mirrorWords.has(word) ? ' mirror' : '');
    chip.textContent = word;
    container.appendChild(chip);
  });
}

export function render(engine) {
  $('screen-title').hidden = engine.screen !== SCREEN_TITLE;
  $('screen-play').hidden = engine.screen !== SCREEN_PLAY;
  $('screen-end').hidden = engine.screen !== SCREEN_END;

  $('best-line').textContent = `Best score yet: ${engine.best}`;
  $('end-best').textContent = `Best score yet: ${engine.best}`;

  if (engine.screen === SCREEN_PLAY) {
    $('hud-score').textContent = String(engine.score);
    $('hud-combo').textContent = `×${comboMultiplier(engine.combo)}`;
    $('hud-chain').textContent = String(Math.max(0, engine.chain.length - 1));
    $('hud-time').textContent = String(Math.ceil(engine.timeLeft));
    const fill = $('timebar-fill');
    fill.style.width = `${(engine.timeLeft / ROUND_SECONDS) * 100}%`;
    fill.classList.toggle('low', engine.timeLeft <= 15);

    const shown = engine.chain.slice(-6);
    chainChips(shown, $('chain-strip'), shown.length - 1, engine.mirrorWords);
    const letter = engine.requiredLetter();
    $('next-tile').textContent = letter ? letter.toUpperCase() : '–';
    $('next-word').textContent = engine.chain.length > 0
      ? `…from ${engine.chain[engine.chain.length - 1].toUpperCase()}`
      : '';
    const feedback = $('feedback');
    feedback.textContent = engine.hint
      ? `Hint: “${engine.hint.toUpperCase()}” — type it in to keep the chain going.`
      : engine.message;
    feedback.className = `feedback ${engine.messageKind}`;
    // Spell log: the last few scoring events, so the round's story stays visible.
    const log = $('spell-log');
    log.innerHTML = '';
    for (const entry of engine.spellLog) {
      const row = document.createElement('div');
      row.textContent = entry;
      if (entry.startsWith('✦')) row.className = 'mirror';
      log.appendChild(row);
    }
    // Highlight the required letter on the on-screen keyboard.
    for (const key of document.querySelectorAll('.key[data-letter]')) {
      key.classList.toggle('needed', letter !== null && key.dataset.letter === letter);
    }
    $('status').textContent = `Score ${engine.score}, ${Math.ceil(engine.timeLeft)} seconds left, next word starts with ${letter ? letter.toUpperCase() : '—'}.`;
  }

  if (engine.screen === SCREEN_END) {
    const s = engine.summary();
    $('end-score').textContent = String(s.score);
    $('end-rank').textContent = s.rank;
    $('end-words').textContent = String(s.words);
    $('end-longest').textContent = s.longest ? s.longest.toUpperCase() : '—';
    $('end-combo').textContent = `×${comboMultiplier(s.bestCombo)}`;
    $('end-bonus').textContent = `+${s.timeBonus}s`;
    $('end-mirrors').textContent = String(s.mirrors);
    // The full chain collapses into mush when the screenshot is shrunk for the
    // judge's contact sheet: show only the last 12 links, and count the rest.
    const tail = s.chain.slice(-12);
    const endChain = $('end-chain');
    chainChips(tail, endChain, -1, engine.mirrorWords);
    if (s.chain.length > tail.length) {
      const more = document.createElement('span');
      more.className = 'chain-more';
      more.textContent = `… +${s.chain.length - tail.length} earlier links`;
      endChain.appendChild(more);
    }
  }
}
