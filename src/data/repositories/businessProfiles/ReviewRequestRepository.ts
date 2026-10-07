import type { NewReviewRequestCampaign, ReviewRequestCampaign, ReviewRequestStatus } from '@/domain/businessProfiles/reviewRequests';
import type { Database } from '@/lib/supabase/database.types';
import { SupabaseRepository } from '../SupabaseRepository';

const CAMPAIGN_COLUMNS = 'id, name, channel, message, send_timing, status, sent_count, opened_count, clicked_count, reviews_gained';

type CampaignRow = Pick<
  Database['public']['Tables']['review_request_campaigns']['Row'],
  'id' | 'name' | 'channel' | 'message' | 'send_timing' | 'status' | 'sent_count' | 'opened_count' | 'clicked_count' | 'reviews_gained'
>;

/** Campaigns that ask recent customers to leave a review. */
export class ReviewRequestRepository extends SupabaseRepository {
  async list(clientId: string): Promise<ReviewRequestCampaign[]> {
    const rows = await this.required(
      'List review request campaigns',
      this.supabase.from('review_request_campaigns').select(CAMPAIGN_COLUMNS).eq('client_id', clientId).order('created_at'),
    );
    return rows.map(toCampaign);
  }

  async create(clientId: string, campaign: NewReviewRequestCampaign, status: ReviewRequestStatus): Promise<ReviewRequestCampaign> {
    const row = await this.required(
      'Create review request campaign',
      this.supabase
        .from('review_request_campaigns')
        .insert({
          client_id: clientId,
          name: campaign.name.trim(),
          channel: campaign.channel,
          message: campaign.message.trim(),
          send_timing: campaign.timing,
          status,
        })
        .select(CAMPAIGN_COLUMNS)
        .single(),
    );
    return toCampaign(row);
  }

  async setStatus(campaignId: string, status: ReviewRequestStatus): Promise<void> {
    await this.execute('Update review request campaign', this.supabase.from('review_request_campaigns').update({ status }).eq('id', campaignId));
  }
}

function toCampaign(row: CampaignRow): ReviewRequestCampaign {
  return {
    id: row.id,
    name: row.name,
    channel: row.channel,
    message: row.message,
    timing: row.send_timing,
    status: row.status,
    sent: row.sent_count,
    opened: row.opened_count,
    clicked: row.clicked_count,
    reviewsGained: row.reviews_gained,
  };
}
