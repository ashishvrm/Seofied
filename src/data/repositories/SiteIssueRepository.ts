import type { IssueStatus, SiteIssue } from '@/domain/siteHealth/siteIssue';
import type { Tables } from '@/lib/supabase/database.types';
import { SupabaseRepository } from './SupabaseRepository';

const ISSUE_COLUMNS =
  'id, issue_key, title, technical_name, severity, status, affected_pages, monthly_visits_at_risk, health_points, effort_label, location, explanation, fix_steps, sample_urls, fix_snippet, updated_at';

type IssueRow = Pick<
  Tables<'site_issues'>,
  | 'id'
  | 'issue_key'
  | 'title'
  | 'technical_name'
  | 'severity'
  | 'status'
  | 'affected_pages'
  | 'monthly_visits_at_risk'
  | 'health_points'
  | 'effort_label'
  | 'location'
  | 'explanation'
  | 'fix_steps'
  | 'sample_urls'
  | 'fix_snippet'
  | 'updated_at'
>;

/** Technical issues found by the site crawl. */
export class SiteIssueRepository extends SupabaseRepository {
  async listForClient(clientId: string): Promise<SiteIssue[]> {
    const rows = await this.required('List site issues', this.supabase.from('site_issues').select(ISSUE_COLUMNS).eq('client_id', clientId).order('position'));
    return rows.map(SiteIssueRepository.toSiteIssue);
  }

  async setStatus(issueId: string, status: IssueStatus): Promise<void> {
    await this.execute('Update site issue', this.supabase.from('site_issues').update({ status }).eq('id', issueId));
  }

  private static toSiteIssue(row: IssueRow): SiteIssue {
    return {
      id: row.id,
      issueKey: row.issue_key,
      title: row.title,
      technicalName: row.technical_name,
      severity: row.severity,
      status: row.status,
      affectedPages: row.affected_pages,
      monthlyVisitsAtRisk: row.monthly_visits_at_risk,
      healthPoints: row.health_points,
      effortLabel: row.effort_label,
      location: row.location,
      explanation: row.explanation,
      fixSteps: row.fix_steps,
      sampleUrls: row.sample_urls,
      fixSnippet: row.fix_snippet,
      updatedAt: row.updated_at,
    };
  }
}
