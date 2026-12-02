// Seeded random: mulberry32. One tiny generator, shared by the engine and the
// screenshot autopilot, so a seed always replays the same round.
export function mulberry32(seed) {
  let a = seed >>> 0;
  return function next() {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Pick one element of `items` with `rng`, or null when empty. */
export function pick(rng, items) {
  if (items.length === 0) return null;
  return items[Math.floor(rng() * items.length)];
}
