import { createHash } from 'node:crypto';
import { DEMO_CLIENT_DATA, DEMO_CLIENT_ROWS, DEMO_WORKSPACE_DATA } from '../prototype/prototypeSampleData';
import { prototypeTuples } from '../prototype/prototypeTuples';
import type { SeedContext, SeedModule } from '../SeedContext';
import { SqlExpression, type SqlRow } from '../sql/SqlStatementBuilder';
import { parseDollarsToCents } from '../sql/sampleParsing';
import { INTEGRATION_CATALOG } from '../../../src/domain/integrations/integrationCatalog';

type WorkspaceRole = 'client_viewer' | 'analyst' | 'strategist' | 'admin';

const ROLE_BY_LABEL: Record<string, WorkspaceRole> = { 'Client viewer': 'client_viewer', Analyst: 'analyst', Strategist: 'strategist', Admin: 'admin' };

/** Integrations connected in the sample workspace, with the status line shown in Settings. */
const CONNECTED_INTEGRATIONS: Record<string, string> = {
  google_search_console: '38 properties · synced 12 min ago',
  google_analytics_4: '21 properties · synced 1h ago',
  slack: '9 channels',
  jira: 'Project SEO',
  bigquery: 'Daily export at 04:00',
};

/** The sample workspace: tenancy, team, administration, audit trail and notifications. */
export class WorkspaceSeed implements SeedModule {
  readonly name = 'workspace';

  statements(context: SeedContext): string[] {
    return [
      context.sql.insert('workspaces', [{ id: context.ids.workspaceId, name: 'Northwind Agency', plan: 'Enterprise' }]),
      context.sql.insert('clients', this.clients(context)),
      context.sql.insert('team_members', this.teamMembers(context)),
      this.ownerStatement(context),
      context.sql.insert('team_member_clients', this.teamMemberClientGrants(context)),
      context.sql.insert('integrations', this.integrations(context)),
      context.sql.insert('ai_provider_settings', this.aiProviders(context)),
      context.sql.insert('ai_job_routing', this.aiJobRouting(context)),
      context.sql.insert('api_keys', this.apiKeys(context)),
      context.sql.insert('audit_events', this.auditEvents(context)),
      context.sql.insert('notifications', this.notifications(context)),
    ];
  }

  private clients(context: SeedContext): SqlRow[] {
    return DEMO_CLIENT_ROWS.map((row, index) => {
      const [name, industry, sitesCount, visibility, visibilityChange, pageOneKeywords, health, aiShare, attentionLevel, statusNote] = row;
      const isSampleClient = index === context.sampleClientIndex;
      return {
        id: context.ids.clientId(index),
        workspace_id: context.ids.workspaceId,
        name,
        industry,
        primary_domain: isSampleClient ? 'halcyonhealth.com' : null,
        markets: isSampleClient ? ['United States', 'United Kingdom'] : ['United States'],
        status_note: statusNote,
        attention_level: attentionLevel,
        sites_count: sitesCount,
        visibility_score: visibility,
        visibility_change: visibilityChange,
        page_one_keywords: pageOneKeywords,
        health_score: health,
        ai_share: aiShare,
        position: index,
      };
    });
  }

  private teamMembers(context: SeedContext): SqlRow[] {
    const members: SqlRow[] = DEMO_WORKSPACE_DATA.MEMBERS.map(([fullName, email, roleLabel, accessLabel, lastActiveLabel], index) => ({
      id: context.ids.teamMemberId(index),
      workspace_id: context.ids.workspaceId,
      full_name: fullName,
      email,
      role: ROLE_BY_LABEL[roleLabel],
      client_scope: accessLabel === 'All clients' || accessLabel === '8 clients' ? 'all' : 'selected',
      status: 'active',
      last_active_at: context.clock.ago(lastActiveLabel),
      position: index,
    }));
    members.push({
      id: context.ids.teamMemberId(members.length),
      workspace_id: context.ids.workspaceId,
      full_name: 'Chris Wong',
      email: 'chris@northwind.agency',
      role: 'analyst',
      client_scope: 'selected',
      status: 'invited',
      last_active_at: null,
      position: members.length,
    });
    return members;
  }

  /**
   * The person running the seed becomes a workspace admin. Their email is supplied at seed time
   * (`set seed.owner_email = '…'`) so it never lands in the committed seed file.
   */
  private ownerStatement(context: SeedContext): string {
    return `insert into public.team_members (workspace_id, full_name, email, role, client_scope, status, position)
select ${context.sql.quote(context.ids.workspaceId)}, split_part(current_setting('seed.owner_email'), '@', 1), current_setting('seed.owner_email'), 'admin', 'all', 'invited', -1
where coalesce(current_setting('seed.owner_email', true), '') <> '';\n`;
  }

  /** Strategists with "6 clients" / "5 clients", the analyst invite and the client viewer get explicit grants. */
  private teamMemberClientGrants(context: SeedContext): SqlRow[] {
    const grantsByMember: Record<number, number[]> = {
      1: [0, 1, 2, 3, 4, 5],
      2: [3, 4, 5, 6, 7],
      4: [context.sampleClientIndex],
      5: [context.sampleClientIndex, 4],
    };
    return Object.entries(grantsByMember).flatMap(([memberIndex, clientIndexes]) =>
      clientIndexes.map((clientIndex) => ({ team_member_id: context.ids.teamMemberId(Number(memberIndex)), client_id: context.ids.clientId(clientIndex) })),
    );
  }

  private integrations(context: SeedContext): SqlRow[] {
    return INTEGRATION_CATALOG.map((integration) => {
      const statusDetail = CONNECTED_INTEGRATIONS[integration.key];
      return {
        workspace_id: context.ids.workspaceId,
        provider_key: integration.key,
        connected: Boolean(statusDetail),
        status_detail: statusDetail ?? '',
        connected_at: statusDetail ? context.clock.date('Aug 12') : null,
      };
    });
  }

  private aiProviders(context: SeedContext): SqlRow[] {
    return prototypeTuples.aiProviders.map(([provider, , , maskedKey, enabled]) => ({
      workspace_id: context.ids.workspaceId,
      provider,
      enabled: Boolean(enabled),
      key_hint: maskedKey.includes('••••') ? maskedKey.split('••••')[1] : '',
      monthly_spend_cents: parseDollarsToCents(DEMO_WORKSPACE_DATA.AIP_SPEND[provider as keyof typeof DEMO_WORKSPACE_DATA.AIP_SPEND]),
    }));
  }

  private aiJobRouting(context: SeedContext): SqlRow[] {
    return DEMO_WORKSPACE_DATA.AIP_JOBS.map(([job, , provider]) => ({ workspace_id: context.ids.workspaceId, job, provider }));
  }

  /** Sample keys are not usable: only a hash of a random value is stored, exactly like real keys. */
  private apiKeys(context: SeedContext): SqlRow[] {
    const lastUsed = ['3 min ago', 'Today', null];
    const created = ['Mar 2', 'Jun 14', 'Aug 30'];
    return DEMO_WORKSPACE_DATA.KEYS0.map(([name, maskedKey], index) => ({
      workspace_id: context.ids.workspaceId,
      name,
      key_prefix: maskedKey.slice(0, maskedKey.indexOf('••••')) + '…' + maskedKey.split('••••')[1],
      key_hash: createHash('sha256').update(`sample-key-${index}-${name}`).digest('hex'),
      last_used_at:
        lastUsed[index] === null
          ? null
          : lastUsed[index] === 'Today'
            ? new SqlExpression("now() - interval '5 hours'")
            : context.clock.ago(lastUsed[index] as string),
      created_at: context.clock.timestamp(created[index]),
    }));
  }

  private auditEvents(context: SeedContext): SqlRow[] {
    return prototypeTuples.auditLog.map(([when, actor, action]) => ({
      workspace_id: context.ids.workspaceId,
      client_id: action.includes('Halcyon Health') ? context.sampleClientId : null,
      actor_label: actor,
      action,
      occurred_at: context.clock.timestamp(when.replace(/ (\d{2}:\d{2})$/, ' · $1')),
    }));
  }

  private notifications(context: SeedContext): SqlRow[] {
    const accentByCssVariable: Record<string, string> = {
      'var(--warn)': 'danger',
      'var(--c2)': 'chart-2',
      'var(--c3)': 'chart-3',
      'var(--c4)': 'chart-4',
      'var(--c6)': 'chart-6',
    };
    return DEMO_CLIENT_DATA.NOTIFS.map(([, title, sourceLine, cssColor, targetScreen]) => {
      const [sourceLabel, agoLabel] = sourceLine.split(' · ');
      return {
        workspace_id: context.ids.workspaceId,
        client_id: context.sampleClientId,
        title,
        source_label: sourceLabel,
        target_screen: targetScreen,
        accent: accentByCssVariable[cssColor] ?? 'chart-2',
        created_at: context.clock.ago(agoLabel),
      };
    });
  }
}
