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
export const SHOT_SEED = 7;            // default seed for ?shot= renders
