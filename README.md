[![make.fun](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![rank](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/indra260/word-game-people-want-to-play/rank.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![reward](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/indra260/word-game-people-want-to-play/reward.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)

# Chainspell — a word-chain rush game

**Chain words. Beat the clock. Keep the chain alive.**

Chainspell is a browser word game built for the [make.fun "Build a Word Game People Want to Play" competition](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01). It runs entirely offline: open `game/index.html` in a desktop browser (or serve the folder) and play with your keyboard or mouse.

## How to play

1. **Chain words:** every word must start with the **last letter** of the word before it — `EMBER → RIVER → ROCKET → TIGER…`
2. **90 seconds** on the clock. Every word you land adds **+4s**.
3. **Combos pay:** answer fast and your multiplier climbs ×1 → ×4. A miss resets it.
4. **Rare letters pay:** J, Q, X, Z are worth bonus points.
5. **Stuck?** **Hint** shows a word (combo resets). **Skip** starts a fresh chain for −5s.

Type with your keyboard, or tap the on-screen letter keys. **Enter** submits · **H** hints · **S** skips · **Esc** quits to the title.

## Play it

```sh
node serve.ts   # then open http://localhost:8080
```

No build step, no dependencies, no network requests — the whole game is static files under `game/` (HTML + CSS + ES modules, plus a hand-curated word list).

## Layout

| File | What it does |
|---|---|
| `game/index.html` | The page: title, play and round-over screens |
| `game/style.css` | All styling |
| `game/src/config.js` | Round tuning: clock, scoring, combo rules |
| `game/src/random.js` | Seeded RNG (mulberry32) |
| `game/src/words.js` | The hand-curated word list + start words |
| `game/src/dictionary.js` | Word validation and hint candidates |
| `game/src/engine.js` | The round: state, scoring, combo, timer |
| `game/src/render.js` | All DOM painting from engine state |
| `game/src/input.js` | Keyboard, mouse and on-screen-keyboard input |
| `game/src/shots.js` | Deterministic screenshot scenes (`?shot=start\|play\|end`) |
| `game/src/main.js` | Bootstrap: engine, clock, screenshot mode |
| `main.ts` | Entry program: copies `game/` + `screenshots/` to `/output`, writes `dossier.json` |
| `vendor/makefun-game.ts` | make.fun library (kit copy, unmodified) |

## License

MIT — see [LICENSE](LICENSE).
