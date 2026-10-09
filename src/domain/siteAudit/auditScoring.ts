import { AUDIT_CATEGORIES, type AuditCategory, type AuditSeverity } from './auditChecks';

/** One page's problems, by severity and category, for scoring. */
export type PageIssueTally = { url: string; issues: readonly { severity: AuditSeverity; category: AuditCategory }[] };

const ERROR_WEIGHT = 0.7;
const WARNING_WEIGHT = 0.3;

/**
 * Health is the share of crawled pages free of errors (70%) and free of warnings (30%), so one
 * broken template that touches every page weighs far more than a single stray page. Notices
 * never lower the score.
 */
export function healthScore(pages: readonly PageIssueTally[], category?: AuditCategory): number {
  if (!pages.length) return 0;
  const inScope = (issue: { category: AuditCategory }) => !category || issue.category === category;
  const withoutSeverity = (severity: AuditSeverity) =>
    pages.filter((page) => !page.issues.some((issue) => issue.severity === severity && inScope(issue))).length / pages.length;
  return Math.round(100 * (withoutSeverity('error') * ERROR_WEIGHT + withoutSeverity('warning') * WARNING_WEIGHT));
}

export function categoryScores(pages: readonly PageIssueTally[]): Record<AuditCategory, number> {
  return Object.fromEntries(AUDIT_CATEGORIES.map((category) => [category, healthScore(pages, category)])) as Record<AuditCategory, number>;
}
