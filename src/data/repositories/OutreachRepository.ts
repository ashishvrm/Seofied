import type { NewOutreachProspect, OutreachProspect, OutreachStage } from '@/domain/links/outreachProspect';
import type { Database } from '@/lib/supabase/database.types';
import { SupabaseRepository } from './SupabaseRepository';

const PROSPECT_COLUMNS = 'id, domain, contact, authority, stage, campaign_name, last_activity, last_activity_at';

type ProspectRow = Pick<
  Database['public']['Tables']['outreach_prospects']['Row'],
  'id' | 'domain' | 'contact' | 'authority' | 'stage' | 'campaign_name' | 'last_activity' | 'last_activity_at'
>;

/** Link-building outreach: the sites being pitched and how far each conversation has got. */
export class OutreachRepository extends SupabaseRepository {
  async listProspects(clientId: string): Promise<OutreachProspect[]> {
    const rows = await this.required(
      'List outreach prospects',
      this.supabase.from('outreach_prospects').select(PROSPECT_COLUMNS).eq('client_id', clientId).order('position').order('created_at'),
    );
    return rows.map(OutreachRepository.toProspect);
  }

  async addProspects(clientId: string, prospects: readonly NewOutreachProspect[], firstPosition: number): Promise<OutreachProspect[]> {
    if (!prospects.length) return [];
    const rows = await this.required(
      'Add outreach prospects',
      this.supabase
        .from('outreach_prospects')
        .insert(
          prospects.map((prospect, index) => ({
            client_id: clientId,
            domain: prospect.domain,
            contact: prospect.contact,
            authority: prospect.authority,
            campaign_name: prospect.campaignName,
            last_activity: prospect.lastActivity,
            position: firstPosition + index,
          })),
        )
        .select(PROSPECT_COLUMNS),
    );
    return rows.map(OutreachRepository.toProspect);
  }

  /** Records what just happened with a prospect, optionally moving it to another stage. */
  async recordActivity(prospectId: string, activity: { stage: OutreachStage; lastActivity: string; lastActivityAt: string }): Promise<void> {
    await this.execute(
      'Update outreach prospect',
      this.supabase
        .from('outreach_prospects')
        .update({ stage: activity.stage, last_activity: activity.lastActivity, last_activity_at: activity.lastActivityAt })
        .eq('id', prospectId),
    );
  }

  private static toProspect(row: ProspectRow): OutreachProspect {
    return {
      id: row.id,
      domain: row.domain,
      contact: row.contact,
      authority: row.authority,
      stage: row.stage,
      campaignName: row.campaign_name,
      lastActivity: row.last_activity,
      lastActivityAt: row.last_activity_at,
    };
  }
}
