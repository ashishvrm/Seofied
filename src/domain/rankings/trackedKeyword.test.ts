import { describe, expect, it } from 'vitest';
import { MAX_KEYWORD_LENGTH, MAX_KEYWORD_TAGS, MAX_TAG_LENGTH, normalizeTag, parseKeywordList, withTag } from './trackedKeyword';

describe('normalizeTag', () => {
  it('trims, collapses spaces and caps the length', () => {
    expect(normalizeTag('  brand   terms ')).toBe('brand terms');
    expect(normalizeTag('x'.repeat(MAX_TAG_LENGTH + 10))).toHaveLength(MAX_TAG_LENGTH);
  });
});

describe('withTag', () => {
  it('adds a normalized tag', () => {
    expect(withTag(['local'], '  Money  page ')).toEqual(['local', 'Money page']);
  });

  it('ignores blanks and case-insensitive duplicates', () => {
    expect(withTag(['Local'], '   ')).toEqual(['Local']);
    expect(withTag(['Local'], 'local')).toEqual(['Local']);
  });

  it('stops at the tag limit', () => {
    const full = Array.from({ length: MAX_KEYWORD_TAGS }, (_, index) => `tag ${index}`);
    expect(withTag(full, 'one more')).toEqual(full);
  });

  it('never mutates the input', () => {
    const tags = ['a'];
    withTag(tags, 'b');
    expect(tags).toEqual(['a']);
  });
});

describe('parseKeywordList', () => {
  it('splits on commas and new lines, lower-cases and de-duplicates', () => {
    expect(parseKeywordList('Roof Repair, roof  repair\nGutter cleaning,,\n')).toEqual(['roof repair', 'gutter cleaning']);
  });

  it('drops keywords over the length limit', () => {
    expect(parseKeywordList(`ok,${'k'.repeat(MAX_KEYWORD_LENGTH + 1)}`)).toEqual(['ok']);
  });
});
