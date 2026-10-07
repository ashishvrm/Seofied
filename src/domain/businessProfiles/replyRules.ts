import type { Database } from '@/lib/supabase/database.types';
import type { ReplyTone } from './reviews';

export type ReplyAction = Database['public']['Enums']['reply_action'];
export type ReplyDelay = Database['public']['Enums']['reply_delay'];

export const REVIEW_PLATFORMS = ['Google', 'Yelp', 'Facebook', 'Healthgrades', 'Zocdoc'] as const;

export const REPLY_ACTION_LABELS: Record<ReplyAction, string> = {
  post_automatically: 'Post automatically',
  draft_for_approval: 'Draft for approval',
  alert_and_draft: 'Alert + draft for approval',
};

export const REPLY_DELAY_LABELS: Record<ReplyDelay, string> = {
  immediately: 'Immediately',
  one_hour: 'After 1 hour',
  two_hours: 'After 2 hours',
  four_hours: 'After 4 hours',
  next_business_morning: 'Next business morning',
};

export type ReplyRule = {
  id: string;
  name: string;
  starRatings: number[];
  keywords: string[];
  platforms: string[];
  action: ReplyAction;
  tone: ReplyTone;
  delay: ReplyDelay;
  isEnabled: boolean;
  repliesSent: number;
};

export type NewReplyRule = Omit<ReplyRule, 'id' | 'repliesSent' | 'isEnabled'>;

/** Ratings at or below this never post without a person: Seofied drafts and alerts instead. */
export const HUMAN_REVIEW_RATING = 2;

/** "5★ · mentions “wait”", or "Any rating". */
export function describeTrigger(rule: Pick<ReplyRule, 'starRatings' | 'keywords'>): string {
  const ratings = rule.starRatings.length === 0 || rule.starRatings.length === 5 ? 'Any rating' : rule.starRatings.map((stars) => `${stars}★`).join(', ');
  return rule.keywords.length ? `${ratings} · mentions “${rule.keywords.join('”, “')}”` : ratings;
}

export function describePlatforms(platforms: readonly string[]): string {
  return platforms.length ? platforms.join(', ') : 'All platforms';
}

/** The guard behind "low ratings never post without a human": automatic posting is downgraded. */
export function safeReplyAction(rule: Pick<ReplyRule, 'starRatings' | 'action'>): ReplyAction {
  const coversLowRatings = rule.starRatings.length === 0 || rule.starRatings.some((stars) => stars <= HUMAN_REVIEW_RATING);
  return coversLowRatings && rule.action === 'post_automatically' ? 'alert_and_draft' : rule.action;
}
