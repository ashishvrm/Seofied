import type { Database } from '@/lib/supabase/database.types';

export type ReplyTone = Database['public']['Enums']['reply_tone'];
export const REPLY_TONES: readonly ReplyTone[] = ['warm', 'brief', 'formal'];
export const REPLY_TONE_LABELS: Record<ReplyTone, string> = { warm: 'Warm', brief: 'Brief', formal: 'Formal' };

export type Review = {
  id: string;
  authorName: string;
  rating: number;
  platform: string;
  locationId: string | null;
  body: string;
  postedAt: string;
  replyText: string | null;
  repliedAt: string | null;
  draftReply: string | null;
  draftSubmittedAt: string | null;
};

export type ReviewState = 'replied' | 'awaiting_approval' | 'needs_reply';

export function reviewState(review: Review): ReviewState {
  if (review.repliedAt) return 'replied';
  if (review.draftSubmittedAt) return 'awaiting_approval';
  return 'needs_reply';
}

export const REVIEW_FILTERS = ['all', 'needs_reply', 'low', 'high'] as const;
export type ReviewFilter = (typeof REVIEW_FILTERS)[number];
export const REVIEW_FILTER_LABELS: Record<ReviewFilter, string> = { all: 'All', needs_reply: 'Needs reply', low: '1–3 stars', high: '4–5 stars' };

/** Reviews at or below this rating need a person to approve the reply. */
export const LOW_RATING = 3;

export function matchesReviewFilter(review: Review, filter: ReviewFilter): boolean {
  if (filter === 'needs_reply') return reviewState(review) !== 'replied';
  if (filter === 'low') return review.rating <= LOW_RATING;
  if (filter === 'high') return review.rating > LOW_RATING;
  return true;
}

export function averageRating(reviews: readonly Pick<Review, 'rating'>[]): number | null {
  if (!reviews.length) return null;
  return reviews.reduce((sum, review) => sum + review.rating, 0) / reviews.length;
}

/** Share of reviews at each star rating, 5 down to 1, as whole percentages. */
export function ratingDistribution(reviews: readonly Pick<Review, 'rating'>[]): { stars: number; share: number }[] {
  return [5, 4, 3, 2, 1].map((stars) => ({
    stars,
    share: reviews.length ? Math.round((reviews.filter((review) => review.rating === stars).length / reviews.length) * 100) : 0,
  }));
}

export function replyRate(reviews: readonly Review[]): number {
  return reviews.length ? Math.round((reviews.filter((review) => review.repliedAt).length / reviews.length) * 100) : 0;
}

/** Average time from a review being posted to its reply, in hours; null until something was replied to. */
export function averageReplyHours(reviews: readonly Review[]): number | null {
  const replied = reviews.filter((review): review is Review & { repliedAt: string } => review.repliedAt !== null);
  if (!replied.length) return null;
  const totalHours = replied.reduce((sum, review) => sum + (Date.parse(review.repliedAt) - Date.parse(review.postedAt)) / 3_600_000, 0);
  return Math.max(0, totalHours / replied.length);
}

/** "★★★★☆". Ratings are rounded and kept within 0–5, so bad data can't break the page. */
export function starsLabel(rating: number): string {
  const stars = Number.isFinite(rating) ? Math.min(5, Math.max(0, Math.round(rating))) : 0;
  return '★'.repeat(stars) + '☆'.repeat(5 - stars);
}

/** The task an approver gets for a reply awaiting sign-off; posting the reply completes it. */
export function approvalTaskTitle(review: Pick<Review, 'authorName' | 'rating'>): string {
  return `Approve the reply to ${review.authorName}’s ${review.rating}★ review`;
}
