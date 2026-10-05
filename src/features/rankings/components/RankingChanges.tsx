'use client';

import { useState } from 'react';
import { TrendChart } from '@/components/charts';
import { Badge, Button, Card, CardHeader, CardRow, FilterChips, SegmentedControl, StatTile, StatTileRow, Text } from '@/components/ui';
import type { DatasetValue } from '@/domain/datasets/DatasetDefinition';
import type { ChangePeriod, RankingChange, rankingChangesDataset } from '@/domain/datasets/rankingDatasets';
import {
  CHANGE_FILTER_LABELS,
  CHANGE_FILTERS,
  RankingChangeList,
  describeMove,
  isGain,
  visitsImpact,
  type ChangeFilter,
} from '@/domain/rankings/RankingChangeList';
import { downloadTextFile } from '@/lib/browser/downloadFile';
import { CsvDocument } from '@/lib/csv/CsvDocument';
import { formatCompact, formatNumber, formatVolume } from '@/lib/format/formatters';
import { classNames } from '@/lib/ui/classNames';
import { cssVariables } from '@/lib/ui/cssVariables';
import { categoryColor } from '@/lib/ui/paletteColor';
import styles from './RankingChanges.module.scss';

type Changes = DatasetValue<typeof rankingChangesDataset>;

const PERIODS: readonly { value: ChangePeriod; label: string }[] = [
  { value: '7d', label: '7 days' },
  { value: '30d', label: '30 days' },
  { value: '90d', label: '90 days' },
];

/** What moved over a period: totals, topics, weekly movement and the biggest individual gains and losses. */
export function RankingChanges({ changes, clientName }: { changes: Changes; clientName: string }) {
  const [period, setPeriod] = useState<ChangePeriod>('30d');
  const [filter, setFilter] = useState<ChangeFilter>('all');
  const summary = changes.periods[period];
  const { gains, losses } = new RankingChangeList(changes.items).filtered(filter);
  const periodLabel = PERIODS.find((option) => option.value === period)?.label ?? period;
  const topicColors = new Map(changes.topics.map((topic, index) => [topic.name, categoryColor(index)]));

  const exportCsv = () => {
    const csv = CsvDocument.fromRecords(
      ['Keyword', 'From', 'To', 'Change', 'Monthly searches', 'Visits impact / mo', 'Topic', 'Cause', 'Page'],
      [...gains, ...losses].map((change) => [
        change.keyword,
        change.from ?? '',
        change.to ?? '',
        describeMove(change),
        change.monthlyVolume,
        visitsImpact(change),
        change.topic,
        change.cause,
        change.page,
      ]),
    );
    downloadTextFile(`${clientName} gains and losses (${periodLabel}).csv`, csv.toString());
  };

  return (
    <>
      <div className={styles.toolbar}>
        <SegmentedControl options={PERIODS} value={period} onChange={setPeriod} label="Period" />
        <Button size="sm" onClick={exportCsv}>
          Export CSV
        </Button>
      </div>

      <StatTileRow>
        <StatTile label="Moved up" value={formatNumber(summary.movedUp)} tone="success" />
        <StatTile label="Moved down" value={formatNumber(summary.movedDown)} tone="danger" />
        <StatTile
          label="Net change"
          value={`${summary.movedUp >= summary.movedDown ? '+' : '−'}${formatNumber(Math.abs(summary.movedUp - summary.movedDown))}`}
        />
        <StatTile label="Reached page one" value={formatNumber(summary.reachedPageOne)} tone="success" />
        <StatTile label="Fell off page one" value={formatNumber(summary.fellOffPageOne)} tone="danger" />
        <StatTile
          label="Visits impact"
          value={`${summary.monthlyVisitsImpact >= 0 ? '+' : '−'}${formatCompact(Math.abs(summary.monthlyVisitsImpact))} / mo`}
          tone={summary.monthlyVisitsImpact >= 0 ? 'success' : 'danger'}
        />
      </StatTileRow>

      <CardRow>
        <Card grow={1} basis={360}>
          <CardHeader title={`By topic · ${periodLabel}`} headline={changes.topicsHeadline} />
          <TopicMovement topics={changes.topics} />
        </Card>
        <Card grow={1.4} basis={420}>
          <CardHeader title="Weekly movement" headline={changes.weeklyHeadline} />
          <TrendChart
            series={[
              { name: 'Moved up', color: 'success', values: changes.weeklyGained, filled: true },
              { name: 'Moved down', color: 'danger', values: changes.weeklyLost },
            ]}
            labels={changes.weeks}
            events={changes.events}
            height={200}
            insight={changes.weeklyNote}
          />
        </Card>
      </CardRow>

      <FilterChips
        options={CHANGE_FILTERS.map((value) => ({ value, label: CHANGE_FILTER_LABELS[value] }))}
        value={filter}
        onChange={setFilter}
        label="Show changes"
      />

      <CardRow align="start">
        <ChangeList title="Biggest gains" changes={gains} topicColors={topicColors} emptyMessage="No gains match this filter." />
        <ChangeList title="Biggest losses" changes={losses} topicColors={topicColors} emptyMessage="No losses match this filter." />
      </CardRow>
    </>
  );
}

/** Diverging bars: keywords lost to the left, gained to the right, per topic. */
function TopicMovement({ topics }: { topics: Changes['topics'] }) {
  const largest = Math.max(1, ...topics.flatMap((topic) => [topic.gained, topic.lost]));
  return (
    <div className={styles.topics}>
      <div className={styles.topicLegend} aria-hidden="true">
        <span>Moved down</span>
        <span />
        <span>Moved up</span>
      </div>
      {topics.map((topic) => (
        <div key={topic.name} className={styles.topicRow} aria-label={`${topic.name}: ${topic.gained} up, ${topic.lost} down`}>
          <div className={styles.lostSide}>
            <span className={styles.count}>{topic.lost}</span>
            <span className={classNames(styles.bar, styles.lostBar)} style={cssVariables({ '--bar-share': `${(topic.lost / largest) * 100}%` })} />
          </div>
          <span className={styles.topicName}>{topic.name}</span>
          <div className={styles.gainedSide}>
            <span className={classNames(styles.bar, styles.gainedBar)} style={cssVariables({ '--bar-share': `${(topic.gained / largest) * 100}%` })} />
            <span className={styles.count}>{topic.gained}</span>
          </div>
        </div>
      ))}
    </div>
  );
}

function ChangeList({
  title,
  changes,
  topicColors,
  emptyMessage,
}: {
  title: string;
  changes: readonly RankingChange[];
  topicColors: Map<string, ReturnType<typeof categoryColor>>;
  emptyMessage: string;
}) {
  return (
    <Card grow={1} basis={380}>
      <Text variant="label">{`${title} · ${changes.length}`}</Text>
      {changes.length === 0 ? <Text variant="caption">{emptyMessage}</Text> : null}
      <ul className={styles.changes}>
        {changes.map((change) => {
          const impact = visitsImpact(change);
          return (
            <li key={change.keyword} className={styles.change}>
              <div className={styles.changeHeader}>
                <span className={styles.keyword}>{change.keyword}</span>
                <span className={classNames(styles.move, isGain(change) ? styles.up : styles.down)}>{describeMove(change)}</span>
              </div>
              <div className={styles.changeFacts}>
                <span>
                  {change.from ? `#${change.from}` : '—'} → {change.to ? `#${change.to}` : '—'}
                </span>
                <span>{formatVolume(change.monthlyVolume)}/mo</span>
                {impact ? (
                  <span className={impact > 0 ? styles.upText : styles.downText}>
                    {impact > 0 ? '+' : '−'}
                    {formatNumber(Math.abs(impact))} visits
                  </span>
                ) : null}
                <Badge color={topicColors.get(change.topic) ?? 'chart-3'}>{change.topic}</Badge>
                <span>{change.cause}</span>
                <span className={styles.page}>{change.page}</span>
              </div>
            </li>
          );
        })}
      </ul>
    </Card>
  );
}
