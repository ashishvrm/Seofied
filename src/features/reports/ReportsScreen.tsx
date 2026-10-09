'use client';

import { useState } from 'react';
import { QueryBoundary } from '@/components/data/QueryBoundary';
import { Accent, Badge, Button, Card, EmptyState, Page, ScreenHero, SegmentedControl, Text } from '@/components/ui';
import { useReportScheduleQuery, useReportSharesQuery, useReportsQuery } from '@/data/hooks/useReportQueries';
import { periodLabel, REPORT_CADENCE_LABELS, REPORT_STATUS_INFO, type Report } from '@/domain/reports/report';
import { formatShortDate } from '@/lib/format/formatters';
import { useUrlTab } from '@/lib/hooks/useUrlTab';
import { classNames } from '@/lib/ui/classNames';
import { useActiveClient } from '../workspace/ActiveClientProvider';
import { useWorkspace } from '../workspace/WorkspaceProvider';
import { NewReportDialog } from './components/NewReportDialog';
import { ReportBuilder } from './components/ReportBuilder';
import { ScheduleDialog } from './components/ScheduleDialog';
import { ShareReportDialog } from './components/ShareReportDialog';
import { FunnelsPanel } from './funnels/FunnelsPanel';
import styles from './ReportsScreen.module.scss';
import { useReportActions } from './useReportActions';

const VIEWS = [
  { value: 'reports', label: 'Reports' },
  { value: 'funnels', label: 'Funnels' },
] as const;

/** Client reports written by AI from the period's numbers, approved by the team, shared by link. */
export function ReportsScreen() {
  const client = useActiveClient();
  const reportsQuery = useReportsQuery(client.id);
  return (
    <Page>
      <QueryBoundary query={reportsQuery} loadingMessage="Loading reports…">
        {(reports) => <Reports reports={reports} />}
      </QueryBoundary>
    </Page>
  );
}

function Reports({ reports }: { reports: Report[] }) {
  const client = useActiveClient();
  const { permissions } = useWorkspace();
  const canEdit = permissions.canEditClientData;
  const actions = useReportActions();
  const sharesQuery = useReportSharesQuery(client.id);
  const scheduleQuery = useReportScheduleQuery(client.id);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [isCreating, setIsCreating] = useState(false);
  const [sharing, setSharing] = useState<Report | null>(null);
  const [isScheduling, setIsScheduling] = useState(false);
  const selected = reports.find((report) => report.id === selectedId) ?? reports[0];
  const latestWritten = reports.find((report) => report.narrative);
  const schedule = scheduleQuery.data;
  const [view, openView] = useUrlTab(VIEWS);

  return (
    <>
      <ScreenHero
        eyebrow="Reports"
        context="Written by Seofied AI · you approve before anything is shared"
        title={
          latestWritten ? (
            <>
              {latestWritten.title} is <Accent>already written.</Accent>
            </>
          ) : (
            <>
              Reports your clients <Accent>actually read.</Accent>
            </>
          )
        }
        description={
          schedule
            ? `${REPORT_CADENCE_LABELS[schedule.cadence]} reports for ${schedule.recipients.length} ${schedule.recipients.length === 1 ? 'person' : 'people'}. Pick a report to edit, approve and share.`
            : 'Pick the widgets, let the AI write the summary from the numbers, approve it, and share a link.'
        }
      >
        {canEdit && view === 'reports' ? (
          <div className={styles.heroActions}>
            <Button variant="primary" onClick={() => setIsCreating(true)}>
              New report +
            </Button>
            <Button onClick={() => setIsScheduling(true)}>Schedule</Button>
          </div>
        ) : null}
      </ScreenHero>

      <div className={styles.views}>
        <SegmentedControl label="Reports or funnels" options={VIEWS} value={view} onChange={openView} />
      </div>

      {view === 'funnels' ? <FunnelsPanel /> : null}
      {view === 'reports' && reports.length ? (
        <>
          <ul className={styles.reports} aria-label="Reports">
            {reports.map((report) => (
              <li key={report.id}>
                <button
                  type="button"
                  className={classNames(styles.report, report.id === selected?.id && styles.selected)}
                  aria-pressed={report.id === selected?.id}
                  onClick={() => setSelectedId(report.id)}
                >
                  <span className={styles.reportTitle}>{report.title}</span>
                  <Text variant="meta">{periodLabel(report)}</Text>
                  <span className={styles.reportFooter}>
                    <Badge color={REPORT_STATUS_INFO[report.status].color}>{REPORT_STATUS_INFO[report.status].label}</Badge>
                    <Text variant="meta">{reportDate(report)}</Text>
                  </span>
                </button>
              </li>
            ))}
          </ul>
          {selected ? (
            <ReportBuilder
              key={`${selected.id}-${selected.updatedAt}`}
              report={selected}
              canEdit={canEdit}
              actions={actions}
              onShare={() => setSharing(selected)}
              onSchedule={() => setIsScheduling(true)}
            />
          ) : null}
        </>
      ) : null}
      {view === 'reports' && !reports.length ? (
        <Card>
          <EmptyState
            message="No reports yet."
            actionLabel={canEdit ? 'Create the first report' : undefined}
            onAction={canEdit ? () => setIsCreating(true) : undefined}
          />
        </Card>
      ) : null}

      <NewReportDialog
        isOpen={isCreating}
        isSaving={actions.isSaving.create}
        onCreate={(report) =>
          actions.createReport(report, {
            onDone: (created) => {
              setIsCreating(false);
              setSelectedId(created.id);
            },
          })
        }
        onClose={() => setIsCreating(false)}
      />
      <ShareReportDialog report={sharing} shares={sharesQuery.data ?? []} actions={actions} onClose={() => setSharing(null)} />
      <ScheduleDialog isOpen={isScheduling} schedule={schedule ?? null} actions={actions} onClose={() => setIsScheduling(false)} />
    </>
  );
}

function reportDate(report: Report): string {
  if (report.sentAt) return `Sent ${formatShortDate(report.sentAt.slice(0, 10))}`;
  if (report.approvedAt) return `Approved ${formatShortDate(report.approvedAt.slice(0, 10))}`;
  return `Edited ${formatShortDate(report.updatedAt.slice(0, 10))}`;
}
