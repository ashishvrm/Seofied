'use client';

import { useSearchParams } from 'next/navigation';
import { useState } from 'react';
import { DonutChart, RadarChart, TrendChart } from '@/components/charts';
import { DatasetBoundary } from '@/components/data/DatasetBoundary';
import { QueryBoundary } from '@/components/data/QueryBoundary';
import { Accent, Button, Card, CardHeader, CardRow, Page, ScoreRing, ScreenHero, useToast } from '@/components/ui';
import { useDatasetQuery } from '@/data/hooks/useDatasetQueries';
import { useSiteIssueMutations, useSiteIssuesQuery } from '@/data/hooks/useSiteIssueQueries';
import { siteHealthAreasDataset, siteHealthCrawlDataset } from '@/domain/datasets/siteHealthDatasets';
import { SiteHealthReport } from '@/domain/siteHealth/SiteHealthReport';
import { severityOf, type IssueSeverity, type SiteIssue } from '@/domain/siteHealth/siteIssue';
import type { TaskPriority } from '@/domain/tasks/task';
import { formatCompact, formatNumber, formatShortDate, pluralize } from '@/lib/format/formatters';
import { useActiveClient } from '../workspace/ActiveClientProvider';
import { useWorkspace } from '../workspace/WorkspaceProvider';
import { IssueCard, type IssueActions } from './components/IssueCard';
import styles from './SiteHealthScreen.module.scss';

const TASK_PRIORITY_BY_SEVERITY: Record<IssueSeverity, TaskPriority> = { urgent: 'urgent', high: 'high', medium: 'medium', low: 'low' };
const DEVELOPER_ASSIGNEE = 'Dev team';
/** Score axis bounds snap to multiples of this, so gridlines read 80 · 85 · 90… */
const SCORE_AXIS_STEP = 5;
/** Marks "closed by the person", so a linked issue doesn't reopen itself. */
const CLOSED = '';

/** Technical problems ranked by the traffic they cost, each with a plain-language fix. */
export function SiteHealthScreen() {
  const client = useActiveClient();
  const { session, permissions } = useWorkspace();
  const issuesQuery = useSiteIssuesQuery(client.id);
  const crawlQuery = useDatasetQuery(siteHealthCrawlDataset, client.id);
  const { setStatus, sendToDevelopers } = useSiteIssueMutations(client.id, session.user.userId);
  const { showToast } = useToast();
  // Other screens link here with ?issue=<key> to open one issue (e.g. Pages → "Open the fix").
  const linkedIssueKey = useSearchParams().get('issue');
  const [openIssueId, setOpenIssueId] = useState<string | null>(null);
  const [showsEverything, setShowsEverything] = useState(false);
  const crawl = crawlQuery.data?.value;

  const actions: IssueActions = {
    canEdit: permissions.canEditClientData,
    onSendToDevelopers: (issue) => {
      const task = {
        title: `Fix: ${issue.title}`,
        area: 'audit' as const,
        assigneeName: DEVELOPER_ASSIGNEE,
        dueDate: null,
        priority: TASK_PRIORITY_BY_SEVERITY[issue.severity],
      };
      sendToDevelopers.mutate({ issue, task }, { onSuccess: () => showToast('Added to the dev team’s task list. The fix steps stay here on Site health.') });
    },
    onCopyFix: (issue) => {
      void navigator.clipboard
        .writeText(issue.fixSnippet)
        .then(() => showToast('Fix copied.'))
        .catch(() => showToast('Your browser blocked copying — select the fix and copy it instead.'));
    },
    onMarkFixed: (issue) => {
      setStatus.mutate({ issueId: issue.id, status: 'fixed' });
      showToast(issue.healthPoints ? `Marked fixed — that’s +${issue.healthPoints} on your score once the next check confirms it.` : 'Marked fixed.');
    },
    onReopen: (issue) => setStatus.mutate({ issueId: issue.id, status: 'open' }),
  };

  const toggle = (issue: SiteIssue, isOpen: boolean) => setOpenIssueId(isOpen ? CLOSED : issue.id);

  return (
    <Page>
      <QueryBoundary query={issuesQuery} loadingMessage="Loading site health…">
        {(issues) => {
          const report = new SiteHealthReport(issues, crawl?.score ?? 0);
          const expandedIssueId = openIssueId ?? issues.find((issue) => issue.issueKey === linkedIssueKey)?.id ?? null;
          const pagesBySeverity = report.affectedPagesBySeverity();
          const urgentPages = pagesBySeverity.find((entry) => entry.severity === 'urgent')?.pages ?? 0;
          return (
            <>
              <ScreenHero
                eyebrow="Site health"
                context={crawl ? `${formatNumber(crawl.pagesCrawled)} pages · checked ${formatShortDate(crawl.crawledOn)}` : 'Waiting for the first site check'}
                visual={crawl ? <ScoreRing score={report.score} size="lg" label="Health score" /> : null}
                title={
                  report.fixFirst.length ? (
                    <>
                      Fix <Accent>{pluralize(report.fixFirst.length, 'thing')}</Accent> and you’re at {report.projectedScore}.
                    </>
                  ) : (
                    <>
                      <Accent>Nothing urgent</Accent> to fix.
                    </>
                  )
                }
                description={
                  report.fixFirst.length
                    ? `We sorted everything by how much traffic it costs you — not by how many pages it touches. The top ${report.fixFirst.length} are worth ~${formatCompact(report.fixFirstVisitsAtRisk)} visits a month.`
                    : 'Every issue from the last check is fixed or handed to your developers.'
                }
              />

              <CardRow>
                <DatasetBoundary definition={siteHealthCrawlDataset} ownerId={client.id}>
                  {(value) => (
                    <Card grow={1.6} basis={420}>
                      <CardHeader title={`Health score · ${value.weeks.length} weeks`} headline={value.trendInsight} />
                      <TrendChart
                        series={[
                          { name: 'Health score', color: 'chart-3', values: value.weeklyScores, filled: true },
                          { name: 'Target', color: 'success', values: value.weeks.map(() => value.targetScore), style: 'dashed', weight: 'thin' },
                        ]}
                        labels={value.weeks}
                        events={value.events}
                        minimum={roundDownTo(Math.min(...value.weeklyScores) - 2, SCORE_AXIS_STEP)}
                        maximum={roundUpTo(Math.max(value.targetScore, ...value.weeklyScores) + 2, SCORE_AXIS_STEP)}
                        height={200}
                      />
                    </Card>
                  )}
                </DatasetBoundary>
                <Card grow={1} basis={300}>
                  <CardHeader
                    title="Pages affected"
                    headline={urgentPages ? `${formatNumber(urgentPages)} pages are urgent.` : `${formatNumber(report.affectedPages)} pages still have issues.`}
                  />
                  <DonutChart
                    segments={pagesBySeverity.map(({ severity, pages }) => ({
                      label: severityOf(severity).label,
                      value: pages,
                      color: severityOf(severity).color,
                    }))}
                    centerLabel="pages with issues"
                    size={160}
                  />
                </Card>
              </CardRow>

              {report.fixFirst.length ? (
                <section className={styles.section} aria-labelledby="fix-first">
                  <h2 id="fix-first" className={styles.sectionTitle}>
                    Fix these first
                  </h2>
                  {report.fixFirst.map((issue) => (
                    <IssueCard
                      key={issue.id}
                      issue={issue}
                      isOpen={expandedIssueId === issue.id}
                      onToggle={() => toggle(issue, expandedIssueId === issue.id)}
                      actions={actions}
                    />
                  ))}
                </section>
              ) : null}

              {report.everythingElse.length || report.resolved.length ? (
                <Card padding="list" stacked={false}>
                  <div className={styles.listHeader}>
                    <h2 className={styles.sectionTitle}>Everything else</h2>
                    <Button size="sm" variant="ghost" onClick={() => setShowsEverything((shown) => !shown)} aria-expanded={showsEverything}>
                      {showsEverything ? 'Hide' : `Show ${report.everythingElse.length + report.resolved.length} more`}
                    </Button>
                  </div>
                  {showsEverything
                    ? [...report.everythingElse, ...report.resolved].map((issue) => (
                        <IssueCard
                          key={issue.id}
                          issue={issue}
                          variant="compact"
                          isOpen={expandedIssueId === issue.id}
                          onToggle={() => toggle(issue, expandedIssueId === issue.id)}
                          actions={actions}
                        />
                      ))
                    : null}
                </Card>
              ) : null}

              <DatasetBoundary definition={siteHealthAreasDataset} ownerId={client.id}>
                {(value) => (
                  <Card>
                    <CardHeader title="By area" headline={describeAreas(value.areas)} />
                    <RadarChart
                      axes={value.areas.map((area) => area.name)}
                      series={[
                        { name: 'You', color: 'chart-3', values: value.areas.map((area) => area.score) },
                        { name: 'Industry median', color: 'muted', values: value.areas.map((area) => area.industryMedian), style: 'dashed' },
                      ]}
                      size={320}
                      insight={value.insight}
                    />
                  </Card>
                )}
              </DatasetBoundary>
            </>
          );
        }}
      </QueryBoundary>
    </Page>
  );
}

function roundDownTo(value: number, step: number): number {
  return Math.floor(value / step) * step;
}

function roundUpTo(value: number, step: number): number {
  return Math.min(100, Math.ceil(value / step) * step);
}

/** "Strongest on Security, weakest on International and Speed." */
function describeAreas(areas: readonly { name: string; score: number }[]): string {
  const ranked = [...areas].sort((first, second) => second.score - first.score);
  const weakest = ranked.slice(-2).reverse();
  return `Strongest on ${ranked[0]?.name.toLowerCase()}, weakest on ${weakest.map((area) => area.name.toLowerCase()).join(' and ')}.`;
}
