/**
 * The prototype's deterministic pseudo-random series (a seeded linear congruential generator),
 * reproduced exactly so seeded sample history matches the approved design.
 */
export function seededRandom(seed: number): () => number {
  let state = seed % 233280;
  return () => {
    state = (state * 9301 + 49297) % 233280;
    return state / 233280;
  };
}

/** A random walk of `length` points starting at `start`, drifting by `drift` with noise `volatility`. */
export function randomWalk(seed: number, length: number, start: number, drift: number, volatility: number): number[] {
  const random = seededRandom(seed);
  let value = start;
  return Array.from({ length }, () => {
    value += drift + (random() - 0.5) * volatility;
    return value;
  });
}

export function roundTo(value: number, decimals: number): number {
  const factor = 10 ** decimals;
  return Math.round(value * factor) / factor;
}
