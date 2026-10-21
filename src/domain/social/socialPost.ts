import type { PaletteColor } from '@/lib/ui/paletteColor';
import type { SocialNetwork } from './socialNetworks';

export const SOCIAL_POST_STATUSES = [
  'draft',
  'in_review',
  'changes_requested',
  'approved',
  'scheduled',
  'publishing',
  'published',
  'partially_published',
  'failed',
] as const;
export type SocialPostStatus = (typeof SOCIAL_POST_STATUSES)[number];

export const SOCIAL_POST_STATUS_INFO: Record<SocialPostStatus, { label: string; color: PaletteColor }> = {
  draft: { label: 'Draft', color: 'muted' },
  in_review: { label: 'With the client', color: 'chart-4' },
  changes_requested: { label: 'Changes requested', color: 'danger' },
  approved: { label: 'Approved', color: 'success' },
  scheduled: { label: 'Scheduled', color: 'chart-1' },
  publishing: { label: 'Publishing', color: 'chart-2' },
  published: { label: 'Published', color: 'success' },
  partially_published: { label: 'Partly published', color: 'chart-4' },
  failed: { label: 'Failed', color: 'danger' },
};

export type SocialAccount = {
  id: string;
  network: SocialNetwork;
  externalId: string;
  name: string;
  pictureUrl: string;
  status: 'active' | 'needs_reconnect';
  lastError: string;
  tokenExpiresAt: string | null;
};

export type SocialPostTarget = {
  id: string;
  accountId: string;
  body: string;
  linkUrl: string;
  imageUrl: string;
  status: 'pending' | 'published' | 'failed';
  externalUrl: string;
  error: string;
  publishedAt: string | null;
};

export type SocialPost = {
  id: string;
  title: string;
  status: SocialPostStatus;
  scheduledAt: string | null;
  publishedAt: string | null;
  reviewNote: string;
  reviewedByName: string;
  reviewedAt: string | null;
  createdAt: string;
  targets: SocialPostTarget[];
};

/** Content can change until publishing starts (a published post can only be retried). */
export function isEditable(post: Pick<SocialPost, 'status'>): boolean {
  return ['draft', 'in_review', 'changes_requested', 'approved', 'scheduled'].includes(post.status);
}

/** Failed accounts can be retried by scheduling the post again. */
export function canRetry(post: Pick<SocialPost, 'status'>): boolean {
  return post.status === 'failed' || post.status === 'partially_published';
}

/** The date a post sits on in the calendar (local time): when it's scheduled or went out, else when it was created. */
export function calendarDate(post: Pick<SocialPost, 'scheduledAt' | 'publishedAt' | 'createdAt'>): Date {
  return new Date(post.publishedAt ?? post.scheduledAt ?? post.createdAt);
}

/** The weeks (Monday first) covering a month, as local dates. */
export function monthGrid(year: number, month: number): Date[][] {
  const first = new Date(year, month, 1);
  const start = new Date(year, month, 1 - ((first.getDay() + 6) % 7));
  const weeks: Date[][] = [];
  for (let cursor = new Date(start); weeks.length < 6;) {
    const week = Array.from({ length: 7 }, () => {
      const day = new Date(cursor);
      cursor.setDate(cursor.getDate() + 1);
      return day;
    });
    weeks.push(week);
    if (cursor.getMonth() !== month && cursor > first) break;
  }
  return weeks;
}

export function sameLocalDay(a: Date, b: Date): boolean {
  return a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate();
}

/** "2026-10-21T09:30" in local time, for a datetime-local input. */
export function toLocalInputValue(date: Date): string {
  const pad = (value: number) => String(value).padStart(2, '0');
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`;
}

const WEEK_MS = 7 * 86_400_000;
const MONTH_MS = 30 * 86_400_000;
const NEEDS_ATTENTION: readonly SocialPostStatus[] = ['failed', 'partially_published', 'changes_requested'];

/** The Social screen's headline numbers. */
export function socialSummary(
  posts: readonly SocialPost[],
  now: number,
): { scheduledThisWeek: number; withClient: number; publishedThisMonth: number; needsAttention: number } {
  return {
    scheduledThisWeek: posts.filter((post) => post.status === 'scheduled' && post.scheduledAt !== null && Date.parse(post.scheduledAt) - now < WEEK_MS).length,
    withClient: posts.filter((post) => post.status === 'in_review').length,
    publishedThisMonth: posts.filter((post) => post.publishedAt !== null && now - Date.parse(post.publishedAt) < MONTH_MS).length,
    needsAttention: posts.filter((post) => NEEDS_ATTENTION.includes(post.status)).length,
  };
}
