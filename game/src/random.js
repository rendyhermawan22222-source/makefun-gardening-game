// Embergrove — a tiny seeded random generator (mulberry32).
// The game uses one seeded stream so a screenshot state and a play
// session can be replayed exactly; the seed lives in the save file.

export function makeRng(seed) {
  let a = seed >>> 0;
  return function next() {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// Pick one item from a list with the rng.
export function pick(rng, list) {
  return list[Math.floor(rng() * list.length)];
}

// An integer in [min, max] inclusive.
export function intBetween(rng, min, max) {
  return min + Math.floor(rng() * (max - min + 1));
}

// A small chance roll: true with probability p.
export function chance(rng, p) {
  return rng() < p;
}
