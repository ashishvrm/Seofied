'use client';

import { useRef, useState, type ChangeEvent } from 'react';
import { Button, Card, ConfirmDialog, EmptyState, LoadingState, NoticeBanner, Select, Text, useToast } from '@/components/ui';
import { useFinishedLogFileCleanup, useLogAnalysesQuery, useServerLogMutations } from '@/data/hooks/useServerLogQueries';
import { isAcceptedLogFileName, MAX_LOG_FILE_BYTES, type LogAnalysis } from '@/domain/serverLogs/logSummary';
import type { SiteAudit } from '@/domain/siteAudit/siteAudit';
import { formatBytes } from '@/lib/format/formatters';
import { analysisLabel } from './logLabels';
import { LogAnalysisHistory } from './LogAnalysisHistory';
import { LogAnalysisReport } from './LogAnalysisReport';
import styles from './ServerLogs.module.scss';

type ServerLogsTabProps = { clientId: string; audit: SiteAudit | null; canEdit: boolean };

const FORMATS = 'Apache or Nginx (combined/common), IIS or CloudFront (W3C) and JSON-per-line logs such as Cloudflare’s; plain or .gz';

/**
 * What search and AI crawlers actually requested, from the client's own server logs: upload a
 * log, the worker analyses it, and the report shows Googlebot's activity, crawl waste, AI crawlers
 * and how it compares with the latest site audit.
 */
export function ServerLogsTab({ clientId, audit, canEdit }: ServerLogsTabProps) {
  const analysesQuery = useLogAnalysesQuery(clientId);
  const mutations = useServerLogMutations(clientId);
  const { showToast } = useToast();
  const fileInput = useRef<HTMLInputElement>(null);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [pendingDelete, setPendingDelete] = useState<LogAnalysis | null>(null);
  useFinishedLogFileCleanup(clientId, analysesQuery.data, canEdit);

  if (analysesQuery.isPending) return <LoadingState message="Loading log analyses…" />;
  if (analysesQuery.isError)
    return <EmptyState tone="error" message="We couldn’t load the log analyses." actionLabel="Try again" onAction={() => void analysesQuery.refetch()} />;
  const analyses = analysesQuery.data;
  const inProgress = analyses.filter((analysis) => analysis.status === 'queued' || analysis.status === 'running');
  const completed = analyses.filter((analysis) => analysis.status === 'completed' && analysis.summary);
  const shown = completed.find((analysis) => analysis.id === selectedId) ?? completed[0] ?? null;
  const latestFailure = analyses[0]?.status === 'failed' ? analyses[0] : null;

  const chooseFile = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;
    if (!isAcceptedLogFileName(file.name)) return showToast('That doesn’t look like a log file. Upload a .log, .txt, .json or .gz file.');
    if (file.size > MAX_LOG_FILE_BYTES) return showToast(`The file is ${formatBytes(file.size)}; the limit is 50 MB. Compress it (.gz) or split it.`);
    if (file.size === 0) return showToast('The file is empty.');
    mutations.upload.mutate(file, {
      onSuccess: () => showToast('Uploaded. The analysis usually takes a minute or two.'),
      onError: (error) =>
        showToast(
          error instanceof Error && /already being analysed/.test(error.message)
            ? 'Three logs are already being analysed. Try again when they finish.'
            : 'We couldn’t upload the log. Please try again.',
        ),
    });
  };

  const upload = canEdit ? (
    <>
      <Button size="sm" onClick={() => fileInput.current?.click()} isBusy={mutations.upload.isPending}>
        Upload a log file
      </Button>
      <input
        ref={fileInput}
        type="file"
        accept=".log,.txt,.gz,.json,.jsonl,.ndjson,text/plain,application/gzip"
        className={styles.fileInput}
        aria-label="Server log file"
        onChange={(event) => void chooseFile(event)}
      />
    </>
  ) : null;

  return (
    <>
      <div className={styles.toolbar}>
        <Text variant="caption">{FORMATS}. Up to 50 MB.</Text>
        <span className={styles.toolbarActions}>
          {completed.length > 1 && shown ? (
            <Select
              size="sm"
              aria-label="Log analysis to show"
              value={shown.id}
              onChange={setSelectedId}
              options={completed.map((analysis) => ({ value: analysis.id, label: analysisLabel(analysis) }))}
            />
          ) : null}
          {upload}
        </span>
      </div>

      {inProgress.map((analysis) => (
        <NoticeBanner key={analysis.id} lead={analysis.status === 'running' ? 'Analysing' : 'Waiting for the worker'}>
          {analysis.fileName} ({formatBytes(analysis.fileBytes)}). Results appear here when it’s done.
        </NoticeBanner>
      ))}
      {latestFailure ? (
        <NoticeBanner tone="warning" lead={`${latestFailure.fileName} couldn’t be analysed.`}>
          {latestFailure.failureReason || 'Please upload it again.'}
        </NoticeBanner>
      ) : null}

      {shown?.summary ? (
        <LogAnalysisReport clientId={clientId} analysis={shown} summary={shown.summary} audit={audit} />
      ) : !inProgress.length ? (
        <FirstLog canEdit={canEdit} onUpload={() => fileInput.current?.click()} />
      ) : null}

      {analyses.length ? <LogAnalysisHistory analyses={analyses} canEdit={canEdit} onDelete={setPendingDelete} /> : null}

      <ConfirmDialog
        isOpen={pendingDelete !== null}
        title="Delete this log analysis?"
        description={`The results for ${pendingDelete?.fileName ?? 'this file'} are removed for everyone, along with the uploaded file if it’s still stored.`}
        confirmLabel="Delete"
        tone="danger"
        isBusy={mutations.remove.isPending}
        onCancel={() => setPendingDelete(null)}
        onConfirm={() =>
          pendingDelete &&
          mutations.remove.mutate(pendingDelete, {
            onSuccess: () => {
              setPendingDelete(null);
              showToast('Log analysis deleted.');
            },
            onError: () => showToast('We couldn’t delete it. Please try again.'),
          })
        }
      />
    </>
  );
}

function FirstLog({ canEdit, onUpload }: { canEdit: boolean; onUpload: () => void }) {
  return (
    <Card padding="hero">
      <div className={styles.firstLog}>
        <Text variant="lead">See what Googlebot and AI crawlers really request.</Text>
        <Text variant="caption">
          A site audit shows what crawlers could find; your server’s access log shows what they actually fetched, how often, and what failed. We verify
          Googlebot and Bingbot by DNS so impostors don’t skew the numbers, and keep only totals: the uploaded file, with its visitor addresses, is deleted once
          it’s analysed.
        </Text>
        <Text variant="caption">Ask the site’s developer or host for a week or more of access logs (most hosts offer a download in their control panel).</Text>
        {canEdit ? (
          <div>
            <Button variant="primary" onClick={onUpload}>
              Upload a log file
            </Button>
          </div>
        ) : (
          <Text variant="caption">Ask an editor to upload one.</Text>
        )}
      </div>
    </Card>
  );
}
