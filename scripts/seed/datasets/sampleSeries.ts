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

/** A weekly series that moves from `start` to `end` with gentle deterministic noise. */
export function trendBetween(seed: number, start: number, end: number, points: number, noiseShare = 0.04): number[] {
  const random = seededRandom(seed);
  const noise = Math.abs(end - start) * noiseShare + Math.abs(end) * 0.004;
  return Array.from({ length: points }, (_, index) => {
    const progress = index / (points - 1);
    const jitter = index === points - 1 ? 0 : (random() - 0.5) * 2 * noise;
    return roundTo(start + (end - start) * progress + jitter, 2);
  });
}

const PROTOTYPE_TODAY = new Date(2026, 9, 3);
const weekLabel = new Intl.DateTimeFormat('en-US', { month: 'short', day: 'numeric' });

/** "Jul 11" … "Oct 3": labels for the `count` weeks ending on the prototype's today (Sat Oct 3, 2026). */
export function weekLabelsEndingToday(count: number): string[] {
  return Array.from({ length: count }, (_, index) => {
    const date = new Date(PROTOTYPE_TODAY);
    date.setDate(date.getDate() - (count - 1 - index) * 7);
    return weekLabel.format(date);
  });
}
