'use client';

import { useState } from 'react';
import { BarList } from '@/components/charts';
import { AiInsight, Button, Card, CardHeader, SegmentedControl, Text } from '@/components/ui';
import type { SearchIntentAnalysis } from '@/domain/funnels/funnel';
import { FUNNEL_STAGE_KEYS, FUNNEL_STAGE_LABELS, type FunnelStageKey } from '@/domain/funnels/funnelMetrics';
import { formatCompact, formatRelativeTimeInline } from '@/lib/format/formatters';
import { categoryColor } from '@/lib/ui/paletteColor';
import styles from './Funnels.module.scss';

type SearchIntentCardProps = {
  analysis: SearchIntentAnalysis;
  actions?: { onRefresh: () => void; onDelete: () => void; isRefreshing: boolean };
};

const QUERIES_SHOWN = 12;

/** Where the client's search traffic sits in the buying journey, and the content each stage is missing. */
export function SearchIntentCard({ analysis, actions }: SearchIntentCardProps) {
  const [stage, setStage] = useState<FunnelStageKey>(() => FUNNEL_STAGE_KEYS.find((key) => analysis.queries.some((query) => query.stage === key)) ?? 'tofu');
  const totals = FUNNEL_STAGE_KEYS.map((key) => {
    const queries = analysis.queries.filter((query) => query.stage === key);
    return {
      key,
      clicks: queries.reduce((total, query) => total + query.clicks, 0),
      impressions: queries.reduce((total, query) => total + query.impressions, 0),
      count: queries.length,
    };
  });
  const allClicks = totals.reduce((total, entry) => total + entry.clicks, 0) || 1;
  const shown = analysis.queries
    .filter((query) => query.stage === stage)
    .sort((first, second) => second.clicks - first.clicks)
    .slice(0, QUERIES_SHOWN);

  return (
    <Card>
      <CardHeader
        title="Search intent funnel"
        description={`${analysis.queries.length} top queries · ${analysis.period} · analysed ${formatRelativeTimeInline(analysis.analyzedAt)}`}
        action={
          actions ? (
            <div className={styles.cardActions}>
              <Button size="sm" variant="ghost" onClick={actions.onRefresh} isBusy={actions.isRefreshing}>
                ✦ Re-analyse
              </Button>
              <Button size="sm" variant="ghost" onClick={actions.onDelete}>
                Delete
              </Button>
            </div>
          ) : null
        }
      />
      <BarList
        label="Search clicks by funnel stage"
        items={totals.map((entry, index) => ({
          label: `${FUNNEL_STAGE_LABELS[entry.key].short} · ${FUNNEL_STAGE_LABELS[entry.key].name}`,
          value: entry.clicks,
          displayValue: `${formatCompact(entry.clicks)} clicks · ${Math.round((entry.clicks / allClicks) * 100)}%`,
          color: categoryColor(index),
        }))}
      />
      <AiInsight>{analysis.insight}</AiInsight>
      {analysis.gaps.length ? (
        <div className={styles.gaps}>
          <Text variant="eyebrow">Content to add</Text>
          <ul className={styles.gapList}>
            {analysis.gaps.map((gap) => (
              <li key={gap.idea} className={styles.gap}>
                <span className={styles.gapStage}>{FUNNEL_STAGE_LABELS[gap.stage].short}</span>
                {gap.idea}
              </li>
            ))}
          </ul>
        </div>
      ) : null}
      <div className={styles.intentQueries}>
        <SegmentedControl
          label="Funnel stage"
          options={totals.map((entry) => ({ value: entry.key, label: `${FUNNEL_STAGE_LABELS[entry.key].short} · ${entry.count}` }))}
          value={stage}
          onChange={setStage}
        />
        <ul className={styles.queryList} aria-label={`${FUNNEL_STAGE_LABELS[stage].name} queries`}>
          {shown.map((query) => (
            <li key={query.query} className={styles.queryRow}>
              <span className={styles.queryText}>
                {query.query}
                {query.reason ? <span className={styles.queryReason}>{query.reason}</span> : null}
              </span>
              <span className={styles.queryNumbers}>
                {formatCompact(query.clicks)} clicks · {formatCompact(query.impressions)} impr.
              </span>
            </li>
          ))}
          {shown.length ? null : <li className={styles.queryReason}>No top queries in this stage — see the content ideas above.</li>}
        </ul>
      </div>
    </Card>
  );
}
