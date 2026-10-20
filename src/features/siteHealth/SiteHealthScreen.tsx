'use client';

import { useSearchParams } from 'next/navigation';
import { useState } from 'react';
import { QueryBoundary } from '@/components/data/QueryBoundary';
import {
  Accent,
  Button,
  Card,
  DeltaBadge,
  EmptyState,
  NoticeBanner,
  Page,
  ProgressBar,
  ScoreRing,
  ScreenHero,
  SegmentedControl,
  SettingsIcon,
  StatTile,
  StatTileRow,
  Text,
  useCopyToClipboard,
  useToast,
} from '@/components/ui';
import { useAuditChecksQuery, useSiteAuditMutations, useSiteAuditSettingsQuery, useSiteAuditsQuery } from '@/data/hooks/useSiteAuditQueries';
import type { AuditCheckDefinition, AuditSeverity } from '@/domain/siteAudit/auditChecks';
import { defaultAuditSettings, type SiteAuditSettings } from '@/domain/siteAudit/auditSettings';
import { reportedAudits, type SiteAudit } from '@/domain/siteAudit/siteAudit';
import type { TaskPriority } from '@/domain/tasks/task';
import { formatNumber, formatRelativeTimeInline, pluralize } from '@/lib/format/formatters';
import { useUrlTab } from '@/lib/hooks/useUrlTab';
import { useActiveClient } from '../workspace/ActiveClientProvider';
import { useWorkspace } from '../workspace/WorkspaceProvider';
import type { CheckActions } from './components/AuditCheckRow';
import { AuditHistoryTab } from './components/AuditHistoryTab';
import { AuditInsightsTab } from './components/AuditInsightsTab';
import { AuditIssuesTab } from './components/AuditIssuesTab';
import { AuditOverviewTab } from './components/AuditOverviewTab';
import { AuditPagesTab } from './components/AuditPagesTab';
import { AuditSettingsDialog } from './components/AuditSettingsDialog';
import { CoreWebVitalsTab } from './components/CoreWebVitalsTab';
import { ServerLogsTab } from './components/serverLogs/ServerLogsTab';
import { healthColor } from './healthColor';
import styles from './SiteHealthScreen.module.scss';

const TABS = [
  { value: 'overview', label: 'Overview' },
  { value: 'issues', label: 'Issues' },
  { value: 'insights', label: 'Insights & exports' },
  { value: 'pages', label: 'Crawled pages' },
  { value: 'vitals', label: 'Core Web Vitals' },
  { value: 'logs', label: 'Server logs' },
  { value: 'history', label: 'History' },
] as const;

const TASK_PRIORITY: Record<AuditSeverity, TaskPriority> = { error: 'high', warning: 'medium', notice: 'low' };
const DEVELOPER_ASSIGNEE = 'Dev team';

/** A real crawl of the client's site: health score, errors/warnings/notices, every page, Core Web Vitals, server logs and history. */
export function SiteHealthScreen() {
  const client = useActiveClient();
  const { session, permissions } = useWorkspace();
  const canEdit = permissions.canEditClientData;
  const settingsQuery = useSiteAuditSettingsQuery(client.id);
  const auditsQuery = useSiteAuditsQuery(client.id);
  const mutations = useSiteAuditMutations(client.id, session.user.userId);
  const { showToast } = useToast();
  const copy = useCopyToClipboard();
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [tab, openTab] = useUrlTab(TABS);
  const linkedCheck = useSearchParams().get('check');

  const settings = settingsQuery.data ?? null;
  const audits = auditsQuery.data ?? [];
  const running = audits.find((audit) => audit.status === 'running') ?? null;
  const { current, previous } = reportedAudits(audits);
  const latestFailure = audits[0] && (audits[0].status === 'failed' || audits[0].status === 'cancelled') ? audits[0] : null;

  const startAudit = () =>
    mutations.startAudit.mutate(undefined, {
      onSuccess: () => showToast('Audit started. Results appear here as the crawl finishes.'),
      onError: (error) => showToast(error instanceof Error ? error.message : 'We couldn’t start the audit.'),
    });

  const saveSettings = (next: SiteAuditSettings) =>
    mutations.saveSettings.mutate(
      { settings: next, isNew: settings === null },
      {
        onSuccess: () => {
          setIsSettingsOpen(false);
          if (settings === null) startAudit();
          else showToast('Settings saved. They apply from the next audit.');
        },
        onError: () => showToast('We couldn’t save the settings. Please try again.'),
      },
    );

  const checkActions: CheckActions = {
    canEdit,
    onSendToDevelopers: (check: AuditCheckDefinition, affectedCount: number) =>
      mutations.sendToDevelopers.mutate(
        {
          title: `Fix: ${check.title} (${pluralize(affectedCount, 'page')})`,
          area: 'audit',
          assigneeName: DEVELOPER_ASSIGNEE,
          dueDate: null,
          priority: TASK_PRIORITY[check.severity],
        },
        { onSuccess: () => showToast('Added to the dev team’s task list. The affected pages stay listed here.') },
      ),
    onCopyUrls: (urls: string[]) => void copy(urls.join('\n'), `Copied ${pluralize(urls.length, 'URL')}.`),
    onIgnore: (check: AuditCheckDefinition) => {
      if (!settings) return;
      mutations.saveSettings.mutate(
        { settings: { ...settings, ignoredChecks: [...new Set([...settings.ignoredChecks, check.key])] }, isNew: false },
        { onSuccess: () => showToast(`“${check.title}” is ignored. It stops counting from the next audit; undo in Settings.`) },
      );
    },
  };

  const header = (
    <SiteHealthHero
      current={current}
      previous={previous}
      running={running}
      canEdit={canEdit}
      hasSettings={settings !== null}
      isStarting={mutations.startAudit.isPending}
      isStopping={mutations.cancelAudit.isPending}
      onStart={startAudit}
      onStop={() => running && mutations.cancelAudit.mutate(running.id, { onSuccess: () => showToast('Audit stopped.') })}
      onOpenSettings={() => setIsSettingsOpen(true)}
    />
  );

  return (
    <Page>
      <QueryBoundary query={auditsQuery} loadingMessage="Loading site health…">
        {() => (
          <>
            {header}
            {running ? <CrawlProgress audit={running} /> : null}
            {latestFailure && !running ? (
              <NoticeBanner tone="warning" lead={latestFailure.status === 'failed' ? 'The last audit failed.' : 'The last audit was stopped.'}>
                {latestFailure.failureReason || 'Run it again when you’re ready.'}
              </NoticeBanner>
            ) : null}
            {current ? (
              <AuditResults
                clientId={client.id}
                audit={current}
                previous={previous}
                audits={audits}
                ignoredChecks={settings?.ignoredChecks ?? []}
                tab={tab}
                onOpenTab={openTab}
                linkedCheck={linkedCheck}
                actions={checkActions}
              />
            ) : !running ? (
              <FirstAudit
                hasSettings={settings !== null}
                startUrl={settings?.startUrl ?? defaultAuditSettings(client.primaryDomain).startUrl}
                canEdit={canEdit}
                onSetUp={() => setIsSettingsOpen(true)}
                onStart={startAudit}
              />
            ) : null}
          </>
        )}
      </QueryBoundary>
      <AuditSettingsDialog
        isOpen={isSettingsOpen}
        settings={settings ?? defaultAuditSettings(client.primaryDomain)}
        isNew={settings === null}
        isSaving={mutations.saveSettings.isPending}
        canEdit={canEdit}
        onSave={saveSettings}
        onClose={() => setIsSettingsOpen(false)}
      />
    </Page>
  );
}

type SiteHealthHeroProps = {
  current: SiteAudit | null;
  previous: SiteAudit | null;
  running: SiteAudit | null;
  canEdit: boolean;
  hasSettings: boolean;
  isStarting: boolean;
  isStopping: boolean;
  onStart: () => void;
  onStop: () => void;
  onOpenSettings: () => void;
};

function SiteHealthHero({ current, previous, running, canEdit, hasSettings, isStarting, isStopping, onStart, onStop, onOpenSettings }: SiteHealthHeroProps) {
  const score = current?.healthScore ?? null;
  const scoreChange = score !== null && previous?.healthScore != null ? score - previous.healthScore : null;
  return (
    <ScreenHero
      eyebrow="Site health"
      context={
        current
          ? `${formatNumber(current.pagesCrawled)} pages · audited ${formatRelativeTimeInline(current.finishedAt ?? current.startedAt)}`
          : 'Technical SEO audit'
      }
      visual={
        score !== null ? (
          <div className={styles.scoreVisual}>
            <ScoreRing score={score} size="lg" color={healthColor(score)} label="Health score" />
            {scoreChange !== null ? <DeltaBadge value={scoreChange} suffix=" pts" /> : null}
          </div>
        ) : null
      }
      actions={
        <>
          <Button size="sm" variant="ghost" onClick={onOpenSettings} aria-label="Audit settings" trailing={<SettingsIcon />}>
            Settings
          </Button>
          {canEdit && hasSettings ? (
            running ? (
              <Button size="sm" onClick={onStop} isBusy={isStopping}>
                Stop audit
              </Button>
            ) : (
              <Button size="sm" variant="primary" onClick={onStart} isBusy={isStarting}>
                {current ? 'Rescan site' : 'Run audit'}
              </Button>
            )
          ) : null}
        </>
      }
      title={
        current ? (
          current.errorCount ? (
            <>
              <Accent>{pluralize(current.errorCount, 'error')}</Accent> to fix, {pluralize(current.warningCount, 'warning')} to review.
            </>
          ) : (
            <>
              No errors. <Accent>{pluralize(current.warningCount, 'warning')}</Accent> left to review.
            </>
          )
        ) : (
          <>
            Audit the site like <Accent>a search engine</Accent> sees it.
          </>
        )
      }
      description={
        current
          ? 'Errors hurt rankings and visitors now; warnings are worth fixing soon; notices are worth knowing. The score is the share of pages free of errors (70%) and warnings (30%).'
          : 'We crawl every page, check 45+ technical SEO issues, measure Core Web Vitals and keep each audit so you can see what changed.'
      }
    >
      {current ? (
        <StatTileRow>
          <StatTile
            label="Errors"
            value={<CountWithChange value={current.errorCount} previous={previous?.errorCount} />}
            tone={current.errorCount ? 'danger' : 'success'}
          />
          <StatTile label="Warnings" value={<CountWithChange value={current.warningCount} previous={previous?.warningCount} />} />
          <StatTile label="Notices" value={<CountWithChange value={current.noticeCount} previous={previous?.noticeCount} />} />
          <StatTile label="Pages crawled" value={formatNumber(current.pagesCrawled)} />
        </StatTileRow>
      ) : null}
    </ScreenHero>
  );
}

function CountWithChange({ value, previous }: { value: number; previous: number | undefined }) {
  return (
    <span className={styles.countWithChange}>
      {formatNumber(value)}
      {previous !== undefined ? <DeltaBadge value={value - previous} lowerIsBetter /> : null}
    </span>
  );
}

function CrawlProgress({ audit }: { audit: SiteAudit }) {
  const limit = audit.settings?.maxPages ?? audit.pagesDiscovered;
  const percent = limit ? Math.min(99, Math.round((audit.pagesCrawled / Math.max(audit.pagesDiscovered, 1)) * 100)) : 0;
  return (
    <Card>
      <div className={styles.progress} role="status" aria-live="polite">
        <div className={styles.progressText}>
          <Text variant="label">{audit.progressMessage || 'Crawling…'}</Text>
          <Text variant="caption">
            {formatNumber(audit.pagesCrawled)} pages crawled · started {formatRelativeTimeInline(audit.startedAt)} · up to {formatNumber(limit)} pages
          </Text>
        </div>
        <ProgressBar value={percent} color="chart-3" label="Crawl progress" />
      </div>
    </Card>
  );
}

function FirstAudit({
  hasSettings,
  startUrl,
  canEdit,
  onSetUp,
  onStart,
}: {
  hasSettings: boolean;
  startUrl: string;
  canEdit: boolean;
  onSetUp: () => void;
  onStart: () => void;
}) {
  if (!canEdit) return <EmptyState message="No audit has been run for this client yet. Ask an editor to run one." />;
  return (
    <Card padding="hero">
      <div className={styles.firstAudit}>
        <Text variant="lead">{hasSettings ? `Ready to audit ${startUrl}` : 'Set up the first audit'}</Text>
        <Text variant="caption">
          {hasSettings
            ? 'A typical site of a few hundred pages takes 2–5 minutes. You can leave this page; results appear when it’s done.'
            : `Confirm the address to crawl${startUrl ? ` (we suggest ${startUrl})` : ''}, how many pages, and how often to re-check.`}
        </Text>
        <div>
          <Button variant="primary" onClick={hasSettings ? onStart : onSetUp}>
            {hasSettings ? 'Run the first audit' : 'Set up the audit'}
          </Button>
        </div>
      </div>
    </Card>
  );
}

type AuditResultsProps = {
  clientId: string;
  audit: SiteAudit;
  previous: SiteAudit | null;
  audits: readonly SiteAudit[];
  ignoredChecks: readonly string[];
  tab: (typeof TABS)[number]['value'];
  onOpenTab: (tab: (typeof TABS)[number]['value']) => void;
  linkedCheck: string | null;
  actions: CheckActions;
};

function AuditResults({ clientId, audit, previous, audits, ignoredChecks, tab, onOpenTab, linkedCheck, actions }: AuditResultsProps) {
  const checksQuery = useAuditChecksQuery(clientId, audit.id);
  const previousChecks = useAuditChecksQuery(clientId, previous?.id ?? null).data ?? null;
  const [focusedCheck, setFocusedCheck] = useState<string | null>(linkedCheck);
  const visible = (checksQuery.data ?? []).filter((check) => !ignoredChecks.includes(check.checkKey));

  return (
    <>
      <div className={styles.tabs}>
        <SegmentedControl label="Site health views" options={TABS} value={tab} onChange={onOpenTab} />
      </div>
      {tab === 'overview' ? (
        <AuditOverviewTab
          clientId={clientId}
          audit={audit}
          checks={visible}
          onOpenCheck={(checkKey) => {
            setFocusedCheck(checkKey);
            onOpenTab('issues');
          }}
          onOpenVitals={() => onOpenTab('vitals')}
        />
      ) : null}
      {tab === 'issues' ? (
        <AuditIssuesTab
          key={focusedCheck ?? 'issues'}
          clientId={clientId}
          auditId={audit.id}
          checks={visible}
          previousChecks={previous ? previousChecks : null}
          initialCheckKey={focusedCheck}
          actions={actions}
        />
      ) : null}
      {tab === 'insights' ? (
        <AuditInsightsTab
          clientId={clientId}
          audit={audit}
          previous={previous}
          checks={visible}
          previousChecks={previous ? previousChecks : null}
          onOpenCheck={(checkKey) => {
            setFocusedCheck(checkKey);
            onOpenTab('issues');
          }}
        />
      ) : null}
      {tab === 'pages' ? <AuditPagesTab clientId={clientId} auditId={audit.id} /> : null}
      {tab === 'vitals' ? <CoreWebVitalsTab clientId={clientId} audit={audit} /> : null}
      {tab === 'logs' ? <ServerLogsTab clientId={clientId} audit={audit} canEdit={actions.canEdit} /> : null}
      {tab === 'history' ? <AuditHistoryTab audits={audits} /> : null}
    </>
  );
}
