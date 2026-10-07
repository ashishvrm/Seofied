import { safeReplyAction, type NewReplyRule, type ReplyRule } from '@/domain/businessProfiles/replyRules';
import type { Database } from '@/lib/supabase/database.types';
import { SupabaseRepository } from '../SupabaseRepository';

const RULE_COLUMNS = 'id, name, star_ratings, keywords, platforms, action, tone, delay, enabled, replies_sent';

type RuleRow = Pick<
  Database['public']['Tables']['review_reply_rules']['Row'],
  'id' | 'name' | 'star_ratings' | 'keywords' | 'platforms' | 'action' | 'tone' | 'delay' | 'enabled' | 'replies_sent'
>;

/** Rules that reply to reviews automatically, checked top to bottom. */
export class ReplyRuleRepository extends SupabaseRepository {
  async list(clientId: string): Promise<ReplyRule[]> {
    const rows = await this.required(
      'List reply rules',
      this.supabase.from('review_reply_rules').select(RULE_COLUMNS).eq('client_id', clientId).order('position').order('created_at'),
    );
    return rows.map(toRule);
  }

  async create(clientId: string, rule: NewReplyRule, position: number): Promise<ReplyRule> {
    const row = await this.required(
      'Create reply rule',
      this.supabase
        .from('review_reply_rules')
        .insert({
          client_id: clientId,
          name: rule.name.trim(),
          star_ratings: [...rule.starRatings],
          keywords: rule.keywords.map((keyword) => keyword.trim()).filter(Boolean),
          platforms: [...rule.platforms],
          action: safeReplyAction(rule),
          tone: rule.tone,
          delay: rule.delay,
          position,
        })
        .select(RULE_COLUMNS)
        .single(),
    );
    return toRule(row);
  }

  async setEnabled(ruleId: string, isEnabled: boolean): Promise<void> {
    await this.execute('Toggle reply rule', this.supabase.from('review_reply_rules').update({ enabled: isEnabled }).eq('id', ruleId));
  }

  async remove(ruleId: string): Promise<void> {
    await this.execute('Delete reply rule', this.supabase.from('review_reply_rules').delete().eq('id', ruleId));
  }
}

function toRule(row: RuleRow): ReplyRule {
  return {
    id: row.id,
    name: row.name,
    starRatings: row.star_ratings,
    keywords: row.keywords,
    platforms: row.platforms,
    action: row.action,
    tone: row.tone,
    delay: row.delay,
    isEnabled: row.enabled,
    repliesSent: row.replies_sent,
  };
}
