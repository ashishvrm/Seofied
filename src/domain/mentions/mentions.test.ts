import { describe, expect, it } from 'vitest';
import { mentionQueryInputSchema, outreachDomainOf, type Mention } from './mention';
import { MentionMatcher } from './MentionMatcher';
import { DEFAULT_MENTION_FILTER, filterMentions, statusCounts } from './mentionFilter';
import { mentionStats, weeklyMentionCounts, wholeNumberCeiling } from './mentionStats';

describe('MentionMatcher', () => {
  it('matches whole words and phrases, not look-alikes', () => {
    const matcher = new MentionMatcher({ terms: ['supabase', 'Halcyon Health'], contextTerms: [], excludedTerms: [] });
    expect(matcher.matches('We moved to Supabase last week')).toBe(true);
    expect(matcher.matches('Stateless agents on busabase.com')).toBe(false);
    expect(matcher.matches('supabased is not a word')).toBe(false);
    expect(matcher.matches('HALCYON  HEALTH opens a clinic')).toBe(true);
    expect(matcher.matches('Halcyon-Health opens a clinic')).toBe(true);
    expect(matcher.matches('Halcyon’s health plan')).toBe(false);
  });

  it('needs a context term when any are set, and rejects excluded terms', () => {
    const matcher = new MentionMatcher({ terms: ['Halcyon'], contextTerms: ['clinic', 'therapy'], excludedTerms: ['halcyon days', 'video game'] });
    expect(matcher.matches('Halcyon opens a new therapy clinic')).toBe(true);
    expect(matcher.matches('Halcyon is a great word')).toBe(false);
    expect(matcher.matches('Halcyon days at the clinic')).toBe(false);
  });

  it('ignores case and accents, and treats special characters literally', () => {
    expect(new MentionMatcher({ terms: ['Café Noir'], contextTerms: [], excludedTerms: [] }).matches('cafe noir reviews')).toBe(true);
    expect(new MentionMatcher({ terms: ['C++ (book)'], contextTerms: [], excludedTerms: [] }).matches('the c++ (book) is out')).toBe(true);
    expect(new MentionMatcher({ terms: ['a.b'], contextTerms: [], excludedTerms: [] }).matches('axb')).toBe(false);
  });
});

describe('mentionQueryInputSchema', () => {
  it('accepts a valid query and explains invalid ones', () => {
    const valid = {
      name: 'Brand',
      terms: ['Halcyon Health'],
      contextTerms: [],
      excludedTerms: [],
      sources: ['news'],
      feedUrls: ['https://www.google.com/alerts/feeds/1/2'],
      isActive: true,
    };
    expect(mentionQueryInputSchema.safeParse(valid).success).toBe(true);
    const result = mentionQueryInputSchema.safeParse({ ...valid, terms: ['x'], feedUrls: ['http://insecure.example'] });
    expect(result.success).toBe(false);
    expect(result.error?.issues.map((issue) => issue.message)).toEqual(['Each term needs at least 2 characters.', 'Feeds must be https:// addresses.']);
  });
});

describe('mentionStats', () => {
  const mention = (overrides: Partial<Mention>): Mention => ({
    id: Math.random().toString(),
    queryId: 'q',
    source: 'news',
    url: 'https://a.example/x',
    title: '',
    snippet: '',
    author: '',
    domain: 'a.example',
    publishedAt: '2026-10-19T10:00:00Z',
    discoveredAt: '2026-10-19T11:00:00Z',
    reach: null,
    hasLink: null,
    status: 'new',
    ...overrides,
  });

  it('counts volume, linking, sources and domains within the window', () => {
    const stats = mentionStats(
      [
        mention({ hasLink: false }),
        mention({ hasLink: true, source: 'hacker_news', domain: 'news.ycombinator.com', status: 'handled' }),
        mention({ publishedAt: null, discoveredAt: '2026-10-20T08:00:00Z', hasLink: false }),
        mention({ publishedAt: '2026-09-01T00:00:00Z' }),
      ],
      3,
      new Date('2026-10-20T12:00:00Z'),
    );
    expect(stats).toMatchObject({ total: 3, newCount: 2, linked: 1, unlinked: 2 });
    expect(stats.bySource).toEqual([
      { source: 'news', count: 2 },
      { source: 'hacker_news', count: 1 },
    ]);
    expect(stats.topDomains[0]).toEqual({ domain: 'a.example', count: 2 });
  });

  it('finds the domain to contact', () => {
    expect(outreachDomainOf({ domain: 'www.News.example', url: '' })).toBe('news.example');
    expect(outreachDomainOf({ domain: '', url: 'https://blog.example/post' })).toBe('blog.example');
  });
});

describe('filterMentions', () => {
  const base: Mention = {
    id: '1',
    queryId: 'brand',
    source: 'news',
    url: 'https://a.example',
    title: '',
    snippet: '',
    author: '',
    domain: 'a.example',
    publishedAt: null,
    discoveredAt: '2026-10-19T00:00:00Z',
    reach: null,
    hasLink: false,
    status: 'new',
  };
  const mentions: Mention[] = [
    base,
    { ...base, id: '2', status: 'handled', hasLink: true },
    { ...base, id: '3', queryId: 'rival', source: 'hacker_news', hasLink: null },
  ];

  it('combines query, status, source and link filters', () => {
    expect(filterMentions(mentions, DEFAULT_MENTION_FILTER).map((mention) => mention.id)).toEqual(['1', '3']);
    expect(filterMentions(mentions, { ...DEFAULT_MENTION_FILTER, status: 'all', link: 'linked' }).map((mention) => mention.id)).toEqual(['2']);
    expect(filterMentions(mentions, { ...DEFAULT_MENTION_FILTER, queryId: 'rival', source: 'hacker_news' }).map((mention) => mention.id)).toEqual(['3']);
    expect(filterMentions(mentions, { ...DEFAULT_MENTION_FILTER, link: 'unlinked' }).map((mention) => mention.id)).toEqual(['1']);
  });

  it('counts statuses within the other filters', () => {
    expect(statusCounts(mentions, { ...DEFAULT_MENTION_FILTER, queryId: 'brand' })).toEqual({ all: 2, new: 1, handled: 1, ignored: 0 });
  });
});

describe('weeklyMentionCounts', () => {
  it('buckets mentions into weeks ending today', () => {
    const at = (iso: string) => ({ publishedAt: iso, discoveredAt: iso }) as Mention;
    const weeks = weeklyMentionCounts(
      [at('2026-10-20T08:00:00Z'), at('2026-10-14T08:00:00Z'), at('2026-10-13T08:00:00Z'), at('2026-01-01T00:00:00Z')],
      3,
      new Date('2026-10-20T12:00:00Z'),
    );
    expect(weeks.map((week) => week.count)).toEqual([0, 1, 2]);
    expect(weeks[2].weekStart).toBe('2026-10-14');
    expect(wholeNumberCeiling([1])).toBe(4);
    expect(wholeNumberCeiling([9])).toBe(12);
  });
});

describe('MentionMatcher.excerpt', () => {
  const matcher = new MentionMatcher({ terms: ['Supabase'], contextTerms: [], excludedTerms: [] });
  const filler = (words: number) => Array.from({ length: words }, (_, index) => `word${index}`).join(' ');

  it('shows the text around the first match, cut at word boundaries', () => {
    const excerpt = matcher.excerpt(`${filler(120)} we moved to supabase last week ${filler(120)}`, 200);
    expect(excerpt.startsWith('…')).toBe(true);
    expect(excerpt.endsWith('…')).toBe(true);
    expect(excerpt).toContain('we moved to supabase last week');
    expect(excerpt.length).toBeLessThanOrEqual(202);
    expect(excerpt).not.toMatch(/…\S*\d\S* $/);
  });

  it('keeps short text whole and falls back to the start', () => {
    expect(matcher.excerpt('  Short   text  ')).toBe('Short text');
    expect(matcher.excerpt(filler(100), 50).startsWith('word0 ')).toBe(true);
  });
});
