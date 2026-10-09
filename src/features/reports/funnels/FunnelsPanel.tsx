'use client';

import { useMemo, useState } from 'react';
import { PeriodPicker } from '@/components/data/PeriodPicker/PeriodPicker';
import { Button, Card, ConfirmDialog, EmptyState, LoadingState, Text, useToast } from '@/components/ui';
import { useFunnelMutations, useFunnelsQuery } from '@/data/hooks/useFunnelQueries';
import { ANALYTICS_RANGE_LABELS, rangeMonthCount, type AnalyticsComparison, type AnalyticsRange } from '@/domain/analytics/analyticsRange';
import type { Funnel, SearchIntentAnalysis } from '@/domain/funnels/funnel';
import type { FunnelSuggestion } from '@/domain/funnels/funnelAdvice';
import { FunnelMetricValues } from '@/domain/funnels/FunnelCalculator';
import { parseCompactNumber } from '@/lib/format/formatters';
import { apiClient } from '@/lib/http/ApiClient';
import { useActiveClient } from '../../workspace/ActiveClientProvider';
import { useWorkspace } from '../../workspace/WorkspaceProvider';
import { FunnelBuilderDialog, type FunnelDraft } from './FunnelBuilderDialog';
import { FunnelCard } from './FunnelCard';
import { FunnelSuggestionsDialog } from './FunnelSuggestionsDialog';
import { SearchIntentCard } from './SearchIntentCard';
import { useFunnelSources } from './useFunnelSources';
import styles from './Funnels.module.scss';

const MAX_INTENT_QUERIES = 80;

/** Saved funnels for the client: metric funnels, AI suggestions and the search-intent view. */
export function FunnelsPanel() {
  const client = useActiveClient();
  const { permissions } = useWorkspace();
  const canEdit = permissions.canEditClientData;
  const { showToast } = useToast();
  const funnelsQuery = useFunnelsQuery(client.id);
  const { create, update, remove } = useFunnelMutations(client.id);
  const { sources, isLoading } = useFunnelSources(client.id);
  const [range, setRange] = useState<AnalyticsRange>('last_3_months');
  const [comparison, setComparison] = useState<AnalyticsComparison>('previous_period');
  const [editing, setEditing] = useState<Funnel | 'new' | null>(null);
  const [isSuggesting, setIsSuggesting] = useState(false);
  const [deleting, setDeleting] = useState<Funnel | null>(null);
  const [isAnalysing, setIsAnalysing] = useState(false);

  const values = useMemo(() => new FunnelMetricValues(sources, rangeMonthCount(range), comparison), [sources, range, comparison]);
  const periodLabel = ANALYTICS_RANGE_LABELS[range];
  const funnels = funnelsQuery.data ?? [];
  const intentFunnel = funnels.find((funnel) => funnel.kind === 'search_intent') ?? null;
  const metricFunnels = funnels.filter((funnel) => funnel.kind === 'metrics');
  const queryRows = sources.searchConsole?.breakdowns.find((breakdown) => breakdown.key === 'query')?.rows ?? [];

  const saveDraft = (draft: FunnelDraft) => {
    const onSuccess = () => {
      setEditing(null);
      showToast('Funnel saved.');
    };
    if (editing && editing !== 'new') update.mutate({ funnelId: editing.id, changes: { ...draft, searchIntent: null } }, { onSuccess });
    else create.mutate({ ...draft, kind: 'metrics', searchIntent: null, createdBySuggestion: false }, { onSuccess });
  };

  const addSuggestion = (suggestion: FunnelSuggestion) =>
    create.mutate(
      { name: suggestion.name, description: suggestion.description, stages: suggestion.stages, kind: 'metrics', searchIntent: null, createdBySuggestion: true },
      { onSuccess: () => showToast(`“${suggestion.name}” added.`) },
    );

  const analyseSearchIntent = async () => {
    setIsAnalysing(true);
    try {
      const analysis = await apiClient.post<SearchIntentAnalysis>(`/api/clients/${client.id}/funnels/search-intent`, {
        period: sources.searchConsole?.breakdownPeriod ?? 'Latest sync',
        queries: queryRows.slice(0, MAX_INTENT_QUERIES).map((row) => ({
          query: row.label,
          clicks: parseCompactNumber(row.values[0] ?? '0') ?? 0,
          impressions: parseCompactNumber(row.values[1] ?? '0') ?? 0,
        })),
      });
      const changes = { name: 'Search intent funnel', description: 'Top queries by buying stage', stages: [], searchIntent: analysis };
      if (intentFunnel) await update.mutateAsync({ funnelId: intentFunnel.id, changes });
      else await create.mutateAsync({ ...changes, kind: 'search_intent', createdBySuggestion: true });
      showToast('Search queries sorted into the funnel.');
    } catch (thrown) {
      showToast(thrown instanceof Error ? thrown.message : 'The AI couldn’t analyse the queries just now.');
    } finally {
      setIsAnalysing(false);
    }
  };

  if (funnelsQuery.isPending || isLoading) return <LoadingState message="Loading funnels…" />;

  return (
    <div className={styles.panel}>
      <div className={styles.toolbar}>
        <PeriodPicker range={range} comparison={comparison} onRangeChange={setRange} onComparisonChange={setComparison} />
        {canEdit ? (
          <div className={styles.toolbarActions}>
            <Button onClick={() => setIsSuggesting(true)}>✦ Suggest funnels</Button>
            <Button onClick={() => void analyseSearchIntent()} isBusy={isAnalysing} disabled={queryRows.length < 3}>
              {intentFunnel ? '✦ Re-analyse search intent' : '✦ Analyse search intent'}
            </Button>
            <Button variant="primary" onClick={() => setEditing('new')}>
              New funnel +
            </Button>
          </div>
        ) : null}
      </div>
      {queryRows.length < 3 && canEdit ? (
        <Text variant="caption">Search intent needs Search Console query data — connect Search Console to use it.</Text>
      ) : null}

      {intentFunnel?.searchIntent ? (
        <SearchIntentCard
          analysis={intentFunnel.searchIntent}
          actions={canEdit ? { onRefresh: () => void analyseSearchIntent(), onDelete: () => setDeleting(intentFunnel), isRefreshing: isAnalysing } : undefined}
        />
      ) : null}

      {metricFunnels.map((funnel) => (
        <FunnelCard
          key={funnel.id}
          funnel={funnel}
          values={values}
          periodLabel={periodLabel}
          actions={canEdit ? { onEdit: () => setEditing(funnel), onDelete: () => setDeleting(funnel) } : undefined}
        />
      ))}

      {!funnels.length ? (
        <Card>
          <EmptyState
            message="No funnels yet. Build one from a template (TOFU → MOFU → BOFU, website, local journey), or let the AI suggest funnels from this client’s data."
            actionLabel={canEdit ? 'Build a funnel' : undefined}
            onAction={canEdit ? () => setEditing('new') : undefined}
          />
        </Card>
      ) : null}

      <FunnelBuilderDialog
        isOpen={editing !== null}
        initial={editing && editing !== 'new' ? { name: editing.name, description: editing.description, stages: editing.stages } : null}
        isSaving={create.isPending || update.isPending}
        availableKeys={values.availableKeys()}
        onSave={saveDraft}
        onClose={() => setEditing(null)}
      />
      <FunnelSuggestionsDialog
        isOpen={isSuggesting}
        clientId={client.id}
        values={values}
        periodLabel={periodLabel}
        onAdd={addSuggestion}
        onClose={() => setIsSuggesting(false)}
      />
      <ConfirmDialog
        isOpen={deleting !== null}
        title="Delete this funnel?"
        description={deleting ? `“${deleting.name}” will be removed for everyone. Reports already approved keep their copy.` : undefined}
        confirmLabel="Delete funnel"
        tone="danger"
        isBusy={remove.isPending}
        onConfirm={() => deleting && remove.mutate(deleting.id, { onSuccess: () => setDeleting(null) })}
        onCancel={() => setDeleting(null)}
      />
    </div>
  );
}
