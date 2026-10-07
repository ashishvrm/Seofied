import type { Review } from '@/domain/businessProfiles/reviews';
import type { Database } from '@/lib/supabase/database.types';
import { SupabaseRepository } from '../SupabaseRepository';

const REVIEW_COLUMNS = 'id, author_name, rating, platform, location_id, body, posted_at, reply_text, replied_at, draft_reply, draft_submitted_at';

type ReviewRow = Pick<
  Database['public']['Tables']['reviews']['Row'],
  'id' | 'author_name' | 'rating' | 'platform' | 'location_id' | 'body' | 'posted_at' | 'reply_text' | 'replied_at' | 'draft_reply' | 'draft_submitted_at'
>;

/** Reviews left on the client's profiles, and the replies to them. */
export class ReviewRepository extends SupabaseRepository {
  async list(clientId: string): Promise<Review[]> {
    const rows = await this.required(
      'List reviews',
      this.supabase.from('reviews').select(REVIEW_COLUMNS).eq('client_id', clientId).order('posted_at', { ascending: false }),
    );
    return rows.map(toReview);
  }

  async postReply(reviewId: string, replyText: string): Promise<Review> {
    return this.update('Post review reply', reviewId, {
      reply_text: replyText.trim(),
      replied_at: new Date().toISOString(),
      draft_reply: null,
      draft_submitted_at: null,
    });
  }

  /** Saves the draft for a teammate to approve; it isn't public until someone posts it. */
  async submitDraft(reviewId: string, draftText: string): Promise<Review> {
    return this.update('Submit reply for approval', reviewId, { draft_reply: draftText.trim(), draft_submitted_at: new Date().toISOString() });
  }

  private async update(operation: string, reviewId: string, changes: Database['public']['Tables']['reviews']['Update']): Promise<Review> {
    const row = await this.required(operation, this.supabase.from('reviews').update(changes).eq('id', reviewId).select(REVIEW_COLUMNS).single());
    return toReview(row);
  }
}

function toReview(row: ReviewRow): Review {
  return {
    id: row.id,
    authorName: row.author_name,
    rating: row.rating,
    platform: row.platform,
    locationId: row.location_id,
    body: row.body,
    postedAt: row.posted_at,
    replyText: row.reply_text,
    repliedAt: row.replied_at,
    draftReply: row.draft_reply,
    draftSubmittedAt: row.draft_submitted_at,
  };
}
