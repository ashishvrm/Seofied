import type { Database } from '@/lib/supabase/database.types';
import type { PaletteColor } from '@/lib/ui/paletteColor';

export type IssueSeverity = Database['public']['Enums']['issue_severity'];
export type IssueStatus = Database['public']['Enums']['issue_status'];

export type SiteIssue = {
  id: string;
  /** Stable key from the crawler ("can"), used to link to an issue from other screens. */
  issueKey: string;
  title: string;
  technicalName: string;
  severity: IssueSeverity;
  status: IssueStatus;
  affectedPages: number;
  monthlyVisitsAtRisk: number;
  /** Health score points regained by fixing it. */
  healthPoints: number;
  effortLabel: string;
  location: string;
  explanation: string;
  fixSteps: string[];
  sampleUrls: string[];
  fixSnippet: string;
  updatedAt: string;
};

export const ISSUE_SEVERITIES: readonly { severity: IssueSeverity; label: string; color: PaletteColor }[] = [
  { severity: 'urgent', label: 'Urgent', color: 'danger' },
  { severity: 'high', label: 'High', color: 'chart-4' },
  { severity: 'medium', label: 'Medium', color: 'chart-2' },
  { severity: 'low', label: 'Low', color: 'border-strong' },
];

const STATUS_LABELS: Record<IssueStatus, string> = {
  open: 'Open',
  in_progress: 'With the dev team',
  fixed: 'Fixed · we’ll verify on the next check',
  ignored: 'Ignored',
};

export function severityOf(severity: IssueSeverity) {
  return ISSUE_SEVERITIES.find((entry) => entry.severity === severity) ?? ISSUE_SEVERITIES[3];
}

export function issueStatusLabel(status: IssueStatus): string {
  return STATUS_LABELS[status];
}

export function isResolved(issue: SiteIssue): boolean {
  return issue.status === 'fixed' || issue.status === 'ignored';
}
