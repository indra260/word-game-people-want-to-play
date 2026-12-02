// Keyboard, mouse and on-screen-keyboard input for Chainspell.
import { SCREEN_END, SCREEN_PLAY, SCREEN_TITLE } from './engine.js';

/**
 * Wire up the controls. `actions` is the set of callbacks main.js provides:
 * start, submit(word), hint, skip, quit, again, toTitle, and focusInput.
 */
export function bindInput(engine, actions) {
  const input = document.getElementById('word-input');

  document.getElementById('btn-start').addEventListener('click', () => {
    actions.start();
    input.focus();
  });
  document.getElementById('btn-again').addEventListener('click', () => {
    actions.start();
    input.focus();
  });
  document.getElementById('btn-title').addEventListener('click', actions.toTitle);
  document.getElementById('btn-quit').addEventListener('click', actions.quit);
  document.getElementById('btn-hint').addEventListener('click', actions.hint);
  document.getElementById('btn-skip').addEventListener('click', actions.skip);
  document.getElementById('btn-howto').addEventListener('click', () => {
    document.getElementById('howto-pop').hidden = false;
  });
  document.getElementById('btn-close-howto').addEventListener('click', () => {
    document.getElementById('howto-pop').hidden = true;
    input.focus();
  });

  document.getElementById('word-form').addEventListener('submit', (event) => {
    event.preventDefault();
    actions.submit(input.value);
    input.value = '';
    input.focus();
  });

  // Physical keyboard shortcuts, active while a round runs.
  document.addEventListener('keydown', (event) => {
    if (event.key === 'Enter' && engine.screen === SCREEN_TITLE) {
      event.preventDefault();
      actions.start();
      input.focus();
      return;
    }
    if (event.key === 'Enter' && engine.screen === SCREEN_END) {
      event.preventDefault();
      actions.start();
      input.focus();
      return;
    }
    if (engine.screen !== SCREEN_PLAY) return;
    if (event.key === 'Escape') { actions.quit(); return; }
    // While the word box has focus, letters are typed text — only Escape is a shortcut.
    if (document.activeElement === input) return;
    if (event.key === 'h' || event.key === 'H') { actions.hint(); return; }
    if (event.key === 's' || event.key === 'S') { actions.skip(); return; }
    // Letters typed while the input is not focused still land in it.
    if (/^[a-zA-Z]$/.test(event.key) && document.activeElement !== input) {
      input.value += event.key.toLowerCase();
      input.focus();
    }
  });

  // On-screen keyboard: letters append, Backspace deletes, Enter submits.
  const board = document.getElementById('keyboard');
  board.addEventListener('click', (event) => {
    const key = event.target.closest('.key');
    if (!key || engine.screen !== SCREEN_PLAY) return;
    const label = key.textContent.trim();
    if (label === '⌫ Back') {
      input.value = input.value.slice(0, -1);
    } else if (label === '⏎ Cast') {
      actions.submit(input.value);
      input.value = '';
    } else if (key.dataset.letter) {
      input.value += key.dataset.letter;
    }
    input.focus();
  });

  // Keep the input focused while playing so typing just works.
  input.addEventListener('blur', () => {
    if (engine.screen === SCREEN_PLAY) setTimeout(() => input.focus(), 0);
  });
}
