import { describe, expect, it } from 'vitest';
import { attentionItems, weightedRating } from './attentionItems';
import { buildWidgetSnippet, publicReviewerName, reviewWidgetSetting, widgetReviews } from './reviewWidget';
import {
  approvalTaskTitle,
  averageRating,
  averageReplyHours,
  matchesReviewFilter,
  ratingDistribution,
  replyRate,
  reviewState,
  starsLabel,
  type Review,
} from './reviews';

const review = (overrides: Partial<Review>): Review => ({
  id: Math.random().toString(36).slice(2),
  authorName: 'Maya Chen',
  rating: 5,
  platform: 'Google',
  locationId: null,
  body: 'Great care',
  postedAt: '2026-10-01T10:00:00Z',
  replyText: null,
  repliedAt: null,
  draftReply: null,
  draftSubmittedAt: null,
  ...overrides,
});

describe('reviews', () => {
  it('derives the reply state', () => {
    expect(reviewState(review({}))).toBe('needs_reply');
    expect(reviewState(review({ draftSubmittedAt: '2026-10-02' }))).toBe('awaiting_approval');
    expect(reviewState(review({ draftSubmittedAt: '2026-10-02', repliedAt: '2026-10-03' }))).toBe('replied');
  });

  it('filters by rating band and reply state', () => {
    expect(matchesReviewFilter(review({ rating: 3 }), 'low')).toBe(true);
    expect(matchesReviewFilter(review({ rating: 4 }), 'high')).toBe(true);
    expect(matchesReviewFilter(review({ draftSubmittedAt: 'x' }), 'needs_reply')).toBe(true);
    expect(matchesReviewFilter(review({ repliedAt: 'x' }), 'needs_reply')).toBe(false);
  });

  it('summarises ratings, reply rate and reply time', () => {
    const reviews = [
      review({ rating: 5, repliedAt: '2026-10-01T12:00:00Z' }),
      review({ rating: 4, repliedAt: '2026-10-01T14:00:00Z' }),
      review({ rating: 3 }),
      review({ rating: 5 }),
    ];
    expect(averageRating(reviews)).toBe(4.25);
    expect(averageRating([])).toBeNull();
    expect(ratingDistribution(reviews).map((entry) => entry.share)).toEqual([50, 25, 25, 0, 0]);
    expect(replyRate(reviews)).toBe(50);
    expect(averageReplyHours(reviews)).toBe(3);
    expect(averageReplyHours([review({})])).toBeNull();
  });

  it('draws stars safely for any rating', () => {
    expect(starsLabel(4)).toBe('★★★★☆');
    expect(starsLabel(4.6)).toBe('★★★★★');
    expect(starsLabel(9)).toBe('★★★★★');
    expect(starsLabel(-1)).toBe('☆☆☆☆☆');
    expect(starsLabel(Number.NaN)).toBe('☆☆☆☆☆');
  });

  it('titles approval tasks', () => {
    expect(approvalTaskTitle({ authorName: 'Sam', rating: 2 })).toBe('Approve the reply to Sam’s 2★ review');
  });
});

describe('review widget', () => {
  const settings = reviewWidgetSetting.defaultValue;

  it('shows customers by first name and initial only', () => {
    expect(publicReviewerName('Maya Chen')).toBe('Maya C.');
    expect(publicReviewerName('  maya   chen-li ')).toBe('maya c.');
    expect(publicReviewerName('Prince')).toBe('Prince');
    expect(publicReviewerName('J. .')).toBe('J.');
    expect(publicReviewerName('   ')).toBe('A customer');
  });

  it('picks reviews at the minimum rating from the chosen platforms, six at most', () => {
    const reviews = [review({ rating: 3 }), review({ platform: 'Yelp' }), ...Array.from({ length: 8 }, () => review({}))];
    expect(widgetReviews(reviews, settings)).toHaveLength(6);
    expect(widgetReviews(reviews, { ...settings, sources: 'google' }).every((entry) => entry.platform === 'Google')).toBe(true);
    expect(widgetReviews([review({ rating: 3 })], settings)).toEqual([]);
  });

  it('escapes everything customers wrote', () => {
    const snippet = buildWidgetSnippet({
      businessName: 'Halcyon <Care>',
      settings,
      reviews: [review({ body: '<script>alert(1)</script>', authorName: 'Eve "x" Evil' })],
      rating: 4.8,
      reviewCount: 1200,
    });
    expect(snippet).not.toContain('<script>');
    expect(snippet).toContain('&#60;script&#62;');
    expect(snippet).toContain('Halcyon &#60;Care&#62;');
    expect(snippet).toContain('★ 4.8</span> · 1,200 reviews');
  });

  it('renders a badge without cards', () => {
    const snippet = buildWidgetSnippet({
      businessName: 'Halcyon',
      settings: { ...settings, style: 'badge', showSummary: false },
      reviews: [review({})],
      rating: null,
      reviewCount: 0,
    });
    expect(snippet).toContain('>Halcyon</div>');
    expect(snippet).not.toContain('<figure');
  });
});

describe('attention items', () => {
  it('lists what needs attention, most urgent first', () => {
    const items = attentionItems({
      reviews: [review({ rating: 2 }), review({ rating: 5, draftSubmittedAt: 'x' })],
      questions: [{ answer: '' }, { answer: 'Yes' }] as never,
      profiles: [{ locationId: 'l1', openingHours: [{ day: 'Monday' }] }] as never,
      listings: [
        { name: 'Downtown', status: 'pending_verification', rating: 0, reviewCount: 0 },
        { name: 'Uptown', status: 'verified', rating: 3.9, reviewCount: 40 },
      ] as never,
      locationName: () => 'Main St',
    });
    expect(items.map((item) => item.message)).toEqual([
      '1 low-star review needs a reply',
      '1 reply is waiting for approval',
      '1 unanswered question',
      'Opening hours incomplete for Main St',
      'Downtown is waiting for Google verification',
      'Uptown is rated 3.9',
    ]);
  });

  it('weights the overall rating by review count', () => {
    expect(
      weightedRating([
        { rating: 5, reviewCount: 1 },
        { rating: 4, reviewCount: 3 },
      ]),
    ).toBe(4.25);
    expect(weightedRating([{ rating: 5, reviewCount: 0 }])).toBeNull();
  });
});
