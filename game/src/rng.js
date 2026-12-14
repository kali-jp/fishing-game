/** Seeded generator so a day, a bite and a screenshot can be replayed. */

export function createRng(seed) {
  let x = (seed >>> 0) || 0x6d2b79f5;
  return function rng() {
    x ^= x << 13;
    x >>>= 0;
    x ^= x >>> 17;
    x ^= x << 5;
    x >>>= 0;
    return x / 4294967296;
  };
}
