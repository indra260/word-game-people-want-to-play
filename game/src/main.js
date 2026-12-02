// Chainspell bootstrap: one engine, one render pass per frame, and the ?shot=
// scenes the screenshots are taken from. No network, no storage, no sound —
// everything the game needs is in this folder.
import { SHOT_SEED } from './config.js';
import { Engine } from './engine.js';
import { bindInput } from './input.js';
import { buildKeyboard, render } from './render.js';
import { stageShot } from './shots.js';

const params = new URLSearchParams(location.search);
const seed = Number(params.get('seed') ?? SHOT_SEED) || SHOT_SEED;
const engine = new Engine(seed);
const input = document.getElementById('word-input');

buildKeyboard(() => {});
bindInput(engine, {
  start: () => { engine.startRound(); render(engine); },
  submit: (word) => { engine.submit(word); render(engine); },
  hint: () => { engine.useHint(); render(engine); input.focus(); },
  skip: () => { engine.skip(); render(engine); },
  quit: () => { engine.quitToTitle(); render(engine); },
  toTitle: () => { engine.quitToTitle(); render(engine); },
});

const shot = params.get('shot');
if (shot !== null) {
  // Screenshot mode: stage the scene deterministically, paint once, stop.
  stageShot(shot, engine);
  render(engine);
  document.title = `CHAINSPELL SHOT ${shot.toUpperCase()}`;
  document.documentElement.dataset.shotReady = 'true';
} else {
  // Live play: a 10 Hz clock drives the round; render follows the engine.
  render(engine);
  let last = performance.now();
  setInterval(() => {
    const now = performance.now();
    const dt = Math.min(0.5, (now - last) / 1000);
    last = now;
    if (engine.screen === 'play') {
      engine.tick(dt);
      render(engine);
    }
  }, 100);
}
