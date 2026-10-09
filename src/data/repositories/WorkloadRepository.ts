import type { ClientScreen } from '@/domain/navigation/screens';
import { SupabaseRepository } from './SupabaseRepository';

/** How many items need attention on each screen, shown as sidebar badges. */
export type ScreenWorkload = Partial<Record<ClientScreen, number>>;

const COUNT_ONLY = { count: 'exact', head: true } as const;

/** Counts open work per screen with `count` queries (no rows are transferred). */
export class WorkloadRepository extends SupabaseRepository {
  async countOpenItems(clientId: string): Promise<ScreenWorkload> {
    const [audit, tasks, content, gbp, alerts, agents] = await Promise.all([
      this.latestAuditErrorChecks(clientId),
      this.countRows(
        'Count priority tasks',
        this.supabase.from('tasks').select('id', COUNT_ONLY).eq('client_id', clientId).is('completed_at', null).in('priority', ['urgent', 'high']),
      ),
      this.countRows(
        'Count content awaiting work',
        this.supabase.from('content_items').select('id', COUNT_ONLY).eq('client_id', clientId).in('stage', ['brief_ready', 'in_review']),
      ),
      this.countRows('Count unanswered reviews', this.supabase.from('reviews').select('id', COUNT_ONLY).eq('client_id', clientId).is('replied_at', null)),
      this.countRows(
        'Count open alerts',
        this.supabase.from('alerts').select('id', COUNT_ONLY).eq('client_id', clientId).is('resolved_at', null).in('severity', ['urgent', 'high']),
      ),
      this.countRows(
        'Count pending approvals',
        this.supabase.from('agent_approvals').select('id', COUNT_ONLY).eq('client_id', clientId).eq('status', 'pending'),
      ),
    ]);
    return { audit, tasks, content, gbp, alerts, agents };
  }

  /** Error checks failing in the latest finished site audit. */
  private async latestAuditErrorChecks(clientId: string): Promise<number> {
    const latest = await this.optional(
      'Find latest site audit',
      this.supabase
        .from('site_audits')
        .select('id')
        .eq('client_id', clientId)
        .eq('status', 'completed')
        .order('started_at', { ascending: false })
        .limit(1)
        .maybeSingle(),
    );
    if (!latest) return 0;
    return this.countRows(
      'Count site audit errors',
      this.supabase.from('site_audit_checks').select('check_key', COUNT_ONLY).eq('audit_id', latest.id).eq('severity', 'error'),
    );
  }
}
