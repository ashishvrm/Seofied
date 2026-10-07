import type { Database } from '@/lib/supabase/database.types';
import type { PaletteColor } from '@/lib/ui/paletteColor';

export type ReviewRequestChannel = Database['public']['Enums']['review_request_channel'];
export type ReviewRequestStatus = Database['public']['Enums']['review_request_status'];
export type ReviewRequestTiming = Database['public']['Enums']['review_request_timing'];

export const REVIEW_REQUEST_CHANNELS: readonly ReviewRequestChannel[] = ['email', 'sms'];
export const CHANNEL_LABELS: Record<ReviewRequestChannel, string> = { email: 'Email', sms: 'SMS' };
export const TIMING_LABELS: Record<ReviewRequestTiming, string> = {
  two_hours_after_visit: '2 hours after visit',
  next_morning: 'Next morning',
  three_days_after_visit: '3 days later',
};
export const REQUEST_STATUS_INFO: Record<ReviewRequestStatus, { label: string; color: PaletteColor }> = {
  draft: { label: 'Draft', color: 'muted' },
  active: { label: 'Active', color: 'success' },
  paused: { label: 'Paused', color: 'chart-4' },
};

/** Placeholders the sender fills in per recipient. */
export const MESSAGE_PLACEHOLDERS = ['{first name}', '{review link}'] as const;
export const SMS_LENGTH_LIMIT = 320;

export type ReviewRequestCampaign = {
  id: string;
  name: string;
  channel: ReviewRequestChannel;
  message: string;
  timing: ReviewRequestTiming;
  status: ReviewRequestStatus;
  sent: number;
  opened: number;
  clicked: number;
  reviewsGained: number;
};

export type NewReviewRequestCampaign = Pick<ReviewRequestCampaign, 'name' | 'channel' | 'message' | 'timing'>;

export function conversionRate(campaign: Pick<ReviewRequestCampaign, 'sent' | 'reviewsGained'>): number {
  return campaign.sent ? (campaign.reviewsGained / campaign.sent) * 100 : 0;
}

/** What's wrong with a message, or null when it's ready to send. */
export function messageProblem(message: string, channel: ReviewRequestChannel): string | null {
  if (!message.includes('{review link}')) return 'Include {review link} so people can leave the review in one tap.';
  if (channel === 'sms' && message.length > SMS_LENGTH_LIMIT) return `Keep text messages under ${SMS_LENGTH_LIMIT} characters.`;
  return null;
}

/** The message as one recipient would see it; the real review link is added when it is sent. */
export function previewMessage(message: string): string {
  return message.replaceAll('{first name}', 'Sam').replaceAll('{review link}', '[review link]');
}
