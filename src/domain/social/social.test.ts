import { describe, expect, it } from 'vitest';
import { bodyForNetwork, characterCount, hashtags, targetProblems } from './socialNetworks';
import { calendarDate, canRetry, isEditable, monthGrid, sameLocalDay, socialSummary, toLocalInputValue, type SocialPost } from './socialPost';

describe('targetProblems', () => {
  const draft = { body: 'Launching today', linkUrl: '', imageUrl: '' };

  it('checks length, images, hashtags and links per network', () => {
    expect(targetProblems('linkedin', draft)).toEqual([]);
    expect(targetProblems('instagram', draft)).toEqual(['Instagram posts need an image.']);
    expect(targetProblems('linkedin', { ...draft, body: 'x'.repeat(3001) })).toEqual(['LinkedIn allows 3,000 characters (this has 3,001).']);
    expect(targetProblems('instagram', { ...draft, imageUrl: 'https://cdn/x.png', body: Array.from({ length: 31 }, (_, i) => `#tag${i}`).join(' ') })).toEqual([
      'Instagram allows up to 30 hashtags.',
    ]);
    expect(targetProblems('facebook', { ...draft, body: '', linkUrl: 'not a link' })).toEqual([
      'Facebook needs some text.',
      'The link must be a full web address.',
    ]);
  });

  it('counts characters the way people see them', () => {
    expect(characterCount('café 👋🏽')).toBe(6);
    expect(hashtags('#one two #three\n#4ever not#this')).toEqual(['one', 'three', '4ever']);
  });

  it('adds the link to Instagram captions, which can’t hold clickable links', () => {
    expect(bodyForNetwork('instagram', { body: 'New clinic', linkUrl: 'https://a.example', imageUrl: '' })).toBe('New clinic\n\nhttps://a.example');
    expect(bodyForNetwork('linkedin', { body: 'New clinic', linkUrl: 'https://a.example', imageUrl: '' })).toBe('New clinic');
  });
});

describe('social posts', () => {
  it('knows which posts can be edited or retried', () => {
    expect(isEditable({ status: 'approved' })).toBe(true);
    expect(isEditable({ status: 'published' })).toBe(false);
    expect(canRetry({ status: 'partially_published' })).toBe(true);
    expect(canRetry({ status: 'draft' })).toBe(false);
  });

  it('lays a month out in Monday-first weeks', () => {
    const october = monthGrid(2026, 9);
    expect(october[0][0].getDay()).toBe(1);
    expect(october[0].some((day) => day.getDate() === 1 && day.getMonth() === 9)).toBe(true);
    expect(october.flat().some((day) => day.getDate() === 31 && day.getMonth() === 9)).toBe(true);
    expect(october.every((week) => week.length === 7)).toBe(true);
  });

  it('places posts on the calendar and formats times for inputs', () => {
    expect(sameLocalDay(calendarDate({ scheduledAt: null, publishedAt: null, createdAt: '2026-10-20T10:00:00' }), new Date(2026, 9, 20))).toBe(true);
    expect(toLocalInputValue(new Date(2026, 0, 5, 9, 7))).toBe('2026-01-05T09:07');
  });
});

describe('socialSummary', () => {
  const NOW = Date.parse('2026-10-21T12:00:00Z');
  const post = (overrides: Partial<SocialPost>): SocialPost => ({
    id: Math.random().toString(),
    title: '',
    status: 'draft',
    scheduledAt: null,
    publishedAt: null,
    reviewNote: '',
    reviewedByName: '',
    reviewedAt: null,
    createdAt: '2026-10-01T00:00:00Z',
    targets: [],
    ...overrides,
  });

  it('counts what’s coming, with the client, published and in trouble', () => {
    expect(
      socialSummary(
        [
          post({ status: 'scheduled', scheduledAt: '2026-10-23T09:00:00Z' }),
          post({ status: 'scheduled', scheduledAt: '2026-11-30T09:00:00Z' }),
          post({ status: 'in_review' }),
          post({ status: 'published', publishedAt: '2026-10-10T09:00:00Z' }),
          post({ status: 'partially_published', publishedAt: '2026-08-01T09:00:00Z' }),
          post({ status: 'changes_requested' }),
        ],
        NOW,
      ),
    ).toEqual({ scheduledThisWeek: 1, withClient: 1, publishedThisMonth: 1, needsAttention: 2 });
  });
});
