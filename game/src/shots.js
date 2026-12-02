// The screenshot scenes behind ?shot=start|play|end. Each one plays the real rules
// forward from a fresh engine for a fixed script, so the frame is what a short game
// really looks like and the same seed always gives the same frame.
import { SCREEN_END, SCREEN_PLAY, SCREEN_TITLE } from './engine.js';

const START_WORDS = 0;      // title scene: no round yet, the how-to is the star
const PLAY_WORDS = 10;      // mid-round: a healthy chain, combo climbing, clock ticking
const PLAY_SECONDS_PER_WORD = 5.5; // answers just inside the 6s combo window: combo alive, clock draining
const END_SECONDS_STEP = 0.25;     // end scene: fast-forward the clock to zero

/**
 * Set `engine` to the named scene (start, play or end; any other name is start) and
 * return the screen to show. The autopilot only ever submits words the engine itself
 * accepts, so every chip on screen is a real, legal chain word.
 */
export function stageShot(name, engine) {
  if (name === 'play' || name === 'end') {
    engine.startRound();
    const target = name === 'play' ? PLAY_WORDS : 40;
    for (let n = 0; n < target; n += 1) {
      const word = engine.autopilotWord();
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
