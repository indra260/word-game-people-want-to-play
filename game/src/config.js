// Chainspell tuning: one round, one clock, one chain.
export const ROUND_SECONDS = 90;      // clock at the start of a round
export const TIME_PER_WORD = 4;       // seconds added per valid word
export const SKIP_COST_SECONDS = 5;    // seconds lost when skipping to a fresh chain
export const MIN_WORD_LEN = 3;         // words shorter than this never count
export const MAX_WORD_LEN = 12;        // input cap; the list holds nothing longer
export const COMBO_WINDOW_SECONDS = 6; // answer within this of the last word to keep the combo
export const COMBO_STEP = 0.5;         // each combo level adds this much multiplier
export const COMBO_MAX = 4;            // multiplier cap (x4)
export const POINTS_PER_LETTER = 10;   // base points per letter
// Rare-letter bonus, per occurrence in the word.
export const RARE_BONUS = { j: 15, q: 15, x: 15, z: 15, k: 8, v: 5, w: 5, y: 5 };
// Mirror Spell: a word that starts AND ends with the same letter (LEVEL, RADAR,
// EAGLE) casts a spell — a flat bonus on top of the combo-multiplied points, and
// extra clock on top of the usual +4s, so a mirror word banks +8s in total.
export const MIRROR_BONUS = 100;     // flat points for a mirror word
export const MIRROR_TIME = 4;        // extra seconds on top of TIME_PER_WORD
export const SPELL_LOG_MAX = 3;      // recent scoring events shown under the keyboard
export const SHOT_SEED = 7;            // default seed for ?shot= renders
