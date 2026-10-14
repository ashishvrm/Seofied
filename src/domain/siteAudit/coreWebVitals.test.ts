import { describe, expect, it } from 'vitest';
import { formatWebVital, performanceScoreRating, rateWebVital, WEB_VITAL_DEFINITIONS, WEB_VITALS } from './coreWebVitals';

describe('rateWebVital', () => {
  it('uses Google’s thresholds, inclusive of the good boundary', () => {
    expect(rateWebVital('lcp', 2500)).toBe('good');
    expect(rateWebVital('lcp', 2501)).toBe('needs_improvement');
    expect(rateWebVital('lcp', 4000)).toBe('needs_improvement');
    expect(rateWebVital('lcp', 4001)).toBe('poor');
    expect(rateWebVital('cls', 0.1)).toBe('good');
    expect(rateWebVital('cls', 0.26)).toBe('poor');
    expect(rateWebVital('inp', 200)).toBe('good');
  });

  it('has good below poor for every vital and exactly three core vitals', () => {
    for (const vital of WEB_VITALS) expect(WEB_VITAL_DEFINITIONS[vital].good).toBeLessThan(WEB_VITAL_DEFINITIONS[vital].poor);
    expect(WEB_VITALS.filter((vital) => WEB_VITAL_DEFINITIONS[vital].isCore)).toEqual(['lcp', 'inp', 'cls']);
  });
});

describe('formatWebVital', () => {
  it('formats seconds, milliseconds and scores', () => {
    expect(formatWebVital('lcp', 2400)).toBe('2.4 s');
    expect(formatWebVital('inp', 180.4)).toBe('180 ms');
    expect(formatWebVital('cls', 0.081)).toBe('0.08');
  });
});

describe('performanceScoreRating', () => {
  it('bands PageSpeed scores', () => {
    expect(performanceScoreRating(90)).toBe('good');
    expect(performanceScoreRating(89)).toBe('needs_improvement');
    expect(performanceScoreRating(50)).toBe('needs_improvement');
    expect(performanceScoreRating(49)).toBe('poor');
  });
});
