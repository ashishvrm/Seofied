import { describe, expect, it } from 'vitest';
import type { PageSummary } from '../datasets/pageDatasets';
import { snapshotState } from '../datasets/provenance';
import { pathOfUrl, withSearchKeywords } from './pageKeywords';

const page = (overrides: Partial<PageSummary>): PageSummary =>
  ({ path: '/roof', section: 'Services', rankingKeywords: 0, topKeyword: '', ...overrides }) as PageSummary;
const row = (query: string, url: string, clicks: number) => ({ query, page: url, clicks, impressions: clicks * 10, position: 3 });

describe('pathOfUrl', () => {
  it('returns the path of a URL, or the input when it is not one', () => {
    expect(pathOfUrl('https://example.com/roof?x=1')).toBe('/roof');
    expect(pathOfUrl('https://example.com')).toBe('/');
    expect(pathOfUrl('/already/a/path')).toBe('/already/a/path');
  });
});

describe('withSearchKeywords', () => {
  it('fills keyword count and the top query by clicks for pages that have none', () => {
    const [filled] = withSearchKeywords(
      [page({})],
      [row('roof repair', 'https://example.com/roof', 5), row('roofers', 'https://example.com/roof', 9), row('roofers', 'http://example.com/roof', 1)],
    );
    expect(filled).toMatchObject({ rankingKeywords: 2, topKeyword: 'roofers' });
  });

  it('keeps counts that came with the inventory and pages without queries', () => {
    const counted = page({ rankingKeywords: 12, topKeyword: 'kept' });
    expect(withSearchKeywords([counted, page({ path: '/quiet' })], [row('roof', 'https://example.com/roof', 1)])).toEqual([counted, page({ path: '/quiet' })]);
  });
});

describe('snapshotState', () => {
  it('tells live, sample and missing data apart', () => {
    expect(snapshotState(null)).toBe('missing');
    expect(snapshotState(undefined)).toBe('missing');
    expect(snapshotState({ source: 'sample' })).toBe('sample');
    expect(snapshotState({ source: 'Google Analytics 4' })).toBe('live');
  });
});
