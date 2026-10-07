import type { Database } from '@/lib/supabase/database.types';
import type { PaletteColor } from '@/lib/ui/paletteColor';

export type PostType = Database['public']['Enums']['post_type'];
export type PostStatus = Database['public']['Enums']['post_status'];
export type PostCallToAction = Database['public']['Enums']['post_call_to_action'];

export const POST_TYPES: readonly PostType[] = ['update', 'offer', 'event'];
export const POST_TYPE_INFO: Record<PostType, { label: string; color: PaletteColor }> = {
  update: { label: 'Update', color: 'chart-2' },
  offer: { label: 'Offer', color: 'chart-4' },
  event: { label: 'Event', color: 'chart-6' },
};
export const POST_STATUS_INFO: Record<PostStatus, { label: string; color: PaletteColor }> = {
  draft: { label: 'Draft', color: 'muted' },
  scheduled: { label: 'Scheduled', color: 'chart-4' },
  published: { label: 'Published', color: 'success' },
};
export const CALLS_TO_ACTION: readonly PostCallToAction[] = ['book', 'call', 'learn_more'];
export const CALL_TO_ACTION_LABELS: Record<PostCallToAction, string> = { book: 'Book', call: 'Call', learn_more: 'Learn more' };

export const POST_BODY_LIMIT = 1500;

export type BusinessPost = {
  id: string;
  title: string;
  body: string;
  type: PostType;
  callToAction: PostCallToAction;
  /** Null when the post goes to every location. */
  locationId: string | null;
  status: PostStatus;
  scheduledFor: string | null;
  publishedAt: string | null;
  views: number | null;
  clicks: number | null;
};

export type NewBusinessPost = Pick<BusinessPost, 'title' | 'body' | 'type' | 'callToAction' | 'locationId'> & {
  status: Exclude<PostStatus, 'published'>;
  scheduledFor: string | null;
};

/** A post's headline: the first sentence of its text, short enough for a list. */
export function postTitleFrom(body: string): string {
  const firstSentence = body.trim().split(/(?<=[.!?])\s/)[0] ?? '';
  return firstSentence.length > 90 ? `${firstSentence.slice(0, 87).trimEnd()}…` : firstSentence;
}
