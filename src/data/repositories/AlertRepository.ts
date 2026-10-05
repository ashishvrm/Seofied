import { SNOOZE_DAYS, type Alert, type AlertRule } from '@/domain/alerts/alert';
import { SupabaseRepository } from './SupabaseRepository';

const DAY_IN_MS = 24 * 60 * 60 * 1000;

/** A client's alerts and the rules that raise them. */
export class AlertRepository extends SupabaseRepository {
  async listAlerts(clientId: string): Promise<Alert[]> {
    const rows = await this.required(
      'List alerts',
      this.supabase
        .from('alerts')
        .select('id, title, message, severity, target_screen, action_label, occurred_at, resolved_at, snoozed_until')
        .eq('client_id', clientId)
        .order('occurred_at', { ascending: false }),
    );
    return rows.map((row) => ({
      id: row.id,
      title: row.title,
      message: row.message,
      severity: row.severity,
      targetScreen: row.target_screen,
      actionLabel: row.action_label,
      occurredAt: row.occurred_at,
      resolvedAt: row.resolved_at,
      snoozedUntil: row.snoozed_until,
    }));
  }

  async setResolved(alertId: string, isResolved: boolean): Promise<void> {
    await this.execute(
      'Resolve alert',
      this.supabase
        .from('alerts')
        .update({ resolved_at: isResolved ? new Date().toISOString() : null })
        .eq('id', alertId),
    );
  }

  async snooze(alertId: string): Promise<string> {
    const snoozedUntil = new Date(Date.now() + SNOOZE_DAYS * DAY_IN_MS).toISOString();
    await this.execute('Snooze alert', this.supabase.from('alerts').update({ snoozed_until: snoozedUntil }).eq('id', alertId));
    return snoozedUntil;
  }

  async listRules(clientId: string): Promise<AlertRule[]> {
    const rows = await this.required(
      'List alert rules',
      this.supabase.from('alert_rules').select('id, condition, channel, enabled').eq('client_id', clientId).order('position'),
    );
    return rows;
  }

  async createRule(clientId: string, rule: Omit<AlertRule, 'id'>, position: number): Promise<AlertRule> {
    return this.required(
      'Create alert rule',
      this.supabase
        .from('alert_rules')
        .insert({ client_id: clientId, ...rule, position })
        .select('id, condition, channel, enabled')
        .single(),
    );
  }

  async setRuleEnabled(ruleId: string, enabled: boolean): Promise<void> {
    await this.execute('Toggle alert rule', this.supabase.from('alert_rules').update({ enabled }).eq('id', ruleId));
  }

  async removeRule(ruleId: string): Promise<void> {
    await this.execute('Delete alert rule', this.supabase.from('alert_rules').delete().eq('id', ruleId));
  }
}
