import { describe, expect, it } from 'vitest';
import { clickThroughRate, estimatedVisits, estimatedVisitsChange, isOnPageOne, positionBandColor } from './searchClicks';

describe('clickThroughRate', () => {
  it('gives the page-one curve for whole positions', () => {
    expect(clickThroughRate(1)).toBe(0.28);
    expect(clickThroughRate(10)).toBe(0.017);
  });

  it('rounds averaged positions to the nearest slot', () => {
    expect(clickThroughRate(2.4)).toBe(clickThroughRate(2));
    expect(clickThroughRate(2.6)).toBe(clickThroughRate(3));
  });

  it('falls to the page-two and deeper rates', () => {
    expect(clickThroughRate(11)).toBe(0.01);
    expect(clickThroughRate(20)).toBe(0.01);
    expect(clickThroughRate(21)).toBe(0.002);
  });

  it('is zero when not ranking or the position is not usable', () => {
    expect(clickThroughRate(null)).toBe(0);
    expect(clickThroughRate(0)).toBe(0);
    expect(clickThroughRate(-3)).toBe(0);
    expect(clickThroughRate(Number.NaN)).toBe(0);
  });
});

describe('estimatedVisits', () => {
  it('multiplies volume by the expected click share', () => {
    expect(estimatedVisits(1000, 1)).toBe(280);
    expect(estimatedVisits(1000, null)).toBe(0);
  });

  it('never returns NaN for averaged positions', () => {
    expect(estimatedVisits(1000, 3.7)).toBe(70);
  });
});

describe('estimatedVisitsChange', () => {
  it('is positive when moving up and negative when moving down', () => {
    expect(estimatedVisitsChange(1000, 5, 1)).toBe(230);
    expect(estimatedVisitsChange(1000, 1, 5)).toBe(-230);
    expect(estimatedVisitsChange(1000, null, 3)).toBe(100);
  });
});

describe('isOnPageOne', () => {
  it('covers positions 1 to 10', () => {
    expect(isOnPageOne(10)).toBe(true);
    expect(isOnPageOne(11)).toBe(false);
    expect(isOnPageOne(null)).toBe(false);
  });
});

describe('positionBandColor', () => {
  it('clamps to the last band', () => {
    expect(positionBandColor(0)).toBe('chart-1');
    expect(positionBandColor(99)).toBe('border-strong');
  });
});
