import { ISSUE_SEVERITIES, isResolved, type IssueSeverity, type SiteIssue } from './siteIssue';

const FIX_FIRST_COUNT = 3;
const MAX_SCORE = 100;

/**
 * A client's site health: the crawl's score, adjusted for issues fixed since, and the open issues
 * ranked by the traffic they cost (not by how many pages they touch).
 */
export class SiteHealthReport {
  private readonly unresolved: SiteIssue[];

  constructor(
    private readonly issues: readonly SiteIssue[],
    /** The score when the site was last crawled, with every issue still open. */
    private readonly crawledScore: number,
  ) {
    this.unresolved = issues.filter((issue) => !isResolved(issue)).sort((first, second) => second.monthlyVisitsAtRisk - first.monthlyVisitsAtRisk);
  }

  /** The crawl score plus points for issues fixed since. */
  get score(): number {
    const regained = this.issues.filter((issue) => issue.status === 'fixed').reduce((total, issue) => total + issue.healthPoints, 0);
    return Math.min(MAX_SCORE, this.crawledScore + regained);
  }

  /** The top issues to fix, by traffic at risk. */
  get fixFirst(): SiteIssue[] {
    return this.unresolved.slice(0, FIX_FIRST_COUNT);
  }

  get everythingElse(): SiteIssue[] {
    return this.unresolved.slice(FIX_FIRST_COUNT);
  }

  get resolved(): SiteIssue[] {
    return this.issues.filter(isResolved);
  }

  /** The score once the fix-first issues are done. */
  get projectedScore(): number {
    return Math.min(MAX_SCORE, this.score + this.fixFirst.reduce((total, issue) => total + issue.healthPoints, 0));
  }

  get fixFirstVisitsAtRisk(): number {
    return this.fixFirst.reduce((total, issue) => total + issue.monthlyVisitsAtRisk, 0);
  }

  /** Pages affected by unresolved issues, per severity. */
  affectedPagesBySeverity(): { severity: IssueSeverity; pages: number }[] {
    return ISSUE_SEVERITIES.map(({ severity }) => ({
      severity,
      pages: this.unresolved.filter((issue) => issue.severity === severity).reduce((total, issue) => total + issue.affectedPages, 0),
    }));
  }

  get affectedPages(): number {
    return this.unresolved.reduce((total, issue) => total + issue.affectedPages, 0);
  }
}
