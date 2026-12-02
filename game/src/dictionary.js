// Dictionary lookups over the word list: validation and hint candidates.
import { WORDS } from './words.js';
import { MAX_WORD_LEN, MIN_WORD_LEN } from './config.js';

const SET = new Set(WORDS);

/** Words grouped by first letter, built once. */
const BY_LETTER = new Map();
for (const word of WORDS) {
  const first = word[0];
  if (!BY_LETTER.has(first)) BY_LETTER.set(first, []);
  BY_LETTER.get(first).push(word);
}

/** True when `word` is a real word in the list (lowercase, trimmed). */
export function isWord(word) {
  return SET.has(word);
}

/** All unused words starting with `letter`, in list order. */
export function candidates(letter, used) {
  const list = BY_LETTER.get(letter) ?? [];
  return list.filter((word) => !used.has(word));
}

/** Count of words starting with `letter` (for diagnostics only). */
export function countFor(letter) {
  return (BY_LETTER.get(letter) ?? []).length;
}

/**
 * Why `word` cannot follow `requiredLetter` in this round, or null when it can.
 * `used` holds the words already chained.
 */
export function rejectReason(word, requiredLetter, used) {
  if (word.length < MIN_WORD_LEN) return `Too short — words need at least ${MIN_WORD_LEN} letters.`;
  if (word.length > MAX_WORD_LEN) return `Too long — ${MAX_WORD_LEN} letters max.`;
  if (requiredLetter !== null && word[0] !== requiredLetter) {
    return `Must start with “${requiredLetter.toUpperCase()}”.`;
  }
  if (!isWord(word)) return `“${word.toUpperCase()}” is not in the word list.`;
  if (used.has(word)) return `“${word.toUpperCase()}” is already in the chain.`;
  return null;
}
