import { describe, expect, it } from 'vitest';
import type { Backlink } from '@/domain/datasets/linkDatasets';
import { backlinkKey, countByFilter, filterBacklinks } from './backlinkFilter';

const link = (overrides: Partial<Backlink>): Backlink => ({
  domain: 'news.com',
  sourcePath: '/story',
  anchor: 'best roofers',
  targetPath: '/roofing',
  authority: 50,
  isFollow: true,
  firstSeen: '2026-09-01',
  status: 'live',
  ...overrides,
});

const links = [
  link({}),
  link({ domain: 'blog.io', isFollow: false, status: 'new', anchor: 'click here' }),
  link({ domain: 'spam.biz', status: 'toxic', targetPath: '/' }),
  link({ domain: 'old.org', status: 'lost' }),
];

describe('filterBacklinks', () => {
  it('filters by follow, nofollow and status', () => {
    expect(filterBacklinks(links, 'follow', '')).toHaveLength(3);
    expect(filterBacklinks(links, 'nofollow', '').map((entry) => entry.domain)).toEqual(['blog.io']);
    expect(filterBacklinks(links, 'toxic', '').map((entry) => entry.domain)).toEqual(['spam.biz']);
    expect(filterBacklinks(links, 'lost', '').map((entry) => entry.domain)).toEqual(['old.org']);
  });

  it('searches domain, anchor and target, trimmed and case-insensitive', () => {
    expect(filterBacklinks(links, 'all', '  CLICK ').map((entry) => entry.domain)).toEqual(['blog.io']);
    expect(filterBacklinks(links, 'all', 'roofing')).toHaveLength(3);
    expect(filterBacklinks(links, 'follow', 'blog')).toEqual([]);
  });
});

describe('countByFilter', () => {
  it('counts every chip', () => {
    expect(countByFilter(links)).toEqual({ all: 4, follow: 3, nofollow: 1, new: 1, lost: 1, toxic: 1 });
  });
});

describe('backlinkKey', () => {
  it('identifies one linking page to one target', () => {
    expect(backlinkKey(link({}))).toBe('news.com/story→/roofing');
    expect(backlinkKey(link({ targetPath: '/' }))).not.toBe(backlinkKey(link({})));
  });
});
