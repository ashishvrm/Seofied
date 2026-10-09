import type { AuditCategory, AuditSeverity } from './auditChecks';
import type { SiteAuditSettings } from './auditSettings';

export const SITE_AUDIT_STATUSES = ['running', 'completed', 'failed', 'cancelled'] as const;
export type SiteAuditStatus = (typeof SITE_AUDIT_STATUSES)[number];

/** One crawl of a client's site and its headline numbers. */
export type SiteAudit = {
  id: string;
  status: SiteAuditStatus;
  trigger: 'manual' | 'scheduled';
  startedAt: string;
  finishedAt: string | null;
  pagesCrawled: number;
  pagesDiscovered: number;
  progressMessage: string;
  healthScore: number | null;
  errorCount: number;
  warningCount: number;
  noticeCount: number;
  categoryScores: Partial<Record<AuditCategory, number>>;
  pageSpeedStatus: 'pending' | 'complete' | 'unavailable';
  pageSpeedNote: string;
  stoppedEarlyReason: string;
  failureReason: string;
  /** The settings the crawl ran with. */
  settings: SiteAuditSettings | null;
};

/** How many pages one check flagged in an audit. */
export type AuditCheckResult = { checkKey: string; severity: AuditSeverity; category: AuditCategory; affectedCount: number };

export type AuditFinding = { url: string; detail: string };

export type AuditPage = {
  url: string;
  statusCode: number;
  depth: number | null;
  contentType: string;
  title: string;
  wordCount: number;
  responseMs: number;
  htmlBytes: number;
  isIndexable: boolean;
  inlinks: number;
  errorCount: number;
  warningCount: number;
  noticeCount: number;
};

export type AuditPageFilter = 'all' | 'issues' | 'broken' | 'redirects' | 'noindex';

export type AuditPageQuery = { filter: AuditPageFilter; search: string; page: number; pageSize: number };

/** A check's change since the previous completed audit. */
export type CheckTrend = { previousCount: number | null; isNew: boolean };

/** The latest finished audit (the one the screen reports on) and the one before it, for trends. */
export function reportedAudits(audits: readonly SiteAudit[]): { current: SiteAudit | null; previous: SiteAudit | null } {
  const completed = audits.filter((audit) => audit.status === 'completed');
  return { current: completed[0] ?? null, previous: completed[1] ?? null };
}

export function compareCheck(checkKey: string, previousChecks: readonly AuditCheckResult[] | null): CheckTrend {
  if (!previousChecks) return { previousCount: null, isNew: false };
  const previous = previousChecks.find((check) => check.checkKey === checkKey);
  return { previousCount: previous?.affectedCount ?? 0, isNew: !previous };
}

/** Checks that the previous audit flagged and this one no longer does. */
export function fixedChecks(current: readonly AuditCheckResult[], previous: readonly AuditCheckResult[] | null): AuditCheckResult[] {
  if (!previous) return [];
  return previous.filter((check) => !current.some((candidate) => candidate.checkKey === check.checkKey));
}
