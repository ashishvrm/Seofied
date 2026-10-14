import { describe, expect, it } from 'vitest';
import type { PageSummary } from '@/domain/datasets/pageDatasets';
import { LlmsTxtDocument } from './LlmsTxtDocument';

const page = (overrides: Partial<PageSummary>): PageSummary =>
  ({ path: '/therapy', section: 'Services', monthlyVisits: 100, rankingKeywords: 1200, topKeyword: 'online therapy', ...overrides }) as PageSummary;

const build = (overrides: Partial<Parameters<typeof LlmsTxtDocument.build>[0]> = {}) =>
  LlmsTxtDocument.build({ clientName: 'Halcyon', industry: 'Telehealth', primaryDomain: 'halcyon.com', pages: [page({})], ...overrides }).text;

describe('LlmsTxtDocument', () => {
  it('writes the llms.txt structure with absolute links', () => {
    expect(build()).toBe(
      [
        '# Halcyon',
        '',
        '> Halcyon is a telehealth provider. The pages below are its most visited and most authoritative content.',
        '',
        '## Services',
        '',
        '- [Online therapy](https://halcyon.com/therapy): services · ranks for 1,200 keywords',
        '',
      ].join('\n'),
    );
  });

  it('groups by section in order of the busiest page and keeps at most 40 pages', () => {
    const pages = [
      page({ path: '/blog/a', section: 'Blog', monthlyVisits: 5 }),
      page({ path: '/care', section: 'Services', monthlyVisits: 50 }),
      ...Array.from({ length: 45 }, (_, index) => page({ path: `/x${index}`, section: 'Services', monthlyVisits: 10 })),
    ];
    const text = build({ pages });
    expect(text.indexOf('## Services')).toBeLessThan(text.indexOf('## Blog') === -1 ? Infinity : text.indexOf('## Blog'));
    expect(text.match(/^- \[/gm)).toHaveLength(40);
    expect(text).not.toContain('/blog/a');
  });

  it('normalizes a domain given with a scheme or path', () => {
    expect(build({ primaryDomain: 'https://halcyon.com/' })).toContain('(https://halcyon.com/therapy)');
  });

  it('keeps paths relative rather than writing a broken URL when there is no domain', () => {
    expect(build({ primaryDomain: '' })).toContain('](/therapy)');
  });

  it('links pages on another host directly', () => {
    expect(build({ pages: [page({ path: 'shop.halcyon.com/kits' })] })).toContain('(https://shop.halcyon.com/kits)');
  });

  it('uses "an" before a vowel and copes with a blank industry', () => {
    expect(build({ industry: 'Insurance' })).toContain('Halcyon is an insurance provider.');
    expect(build({ industry: ' ' })).toContain('> Halcyon. The pages');
  });

  it('falls back to the path for a title and strips brackets that would break the link', () => {
    expect(build({ pages: [page({ topKeyword: '' })] })).toContain('- [/therapy](');
    expect(build({ pages: [page({ topKeyword: 'care [new]' })] })).toContain('- [Care new](');
  });
});
