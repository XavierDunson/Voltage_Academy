/** Deterministic generator so practice sets can be redone with new numbers, and tests stay stable. */
export interface Rng {
  next(): number;
  int(lo: number, hi: number): number;
  float(lo: number, hi: number): number;
  pick<T>(items: readonly T[]): T;
}

export function makeRng(seed: number): Rng {
  let state = seed >>> 0;
  const next = () => {
    state = (Math.imul(1664525, state) + 1013904223) >>> 0;
    return state / 4294967296;
  };
  return {
    next,
    int(lo, hi) {
      return lo + Math.floor(next() * (hi - lo + 1));
    },
    float(lo, hi) {
      return lo + next() * (hi - lo);
    },
    pick(items) {
      return items[Math.floor(next() * items.length)]!;
    },
  };
}

export function freshSeed(): number {
  return Math.floor(Math.random() * 0x7fffffff);
}
