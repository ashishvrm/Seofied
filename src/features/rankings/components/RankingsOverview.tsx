'use client';

import { useState } from 'react';
import { DonutChart, Sparkline, TrendChart } from '@/components/charts';
import { DatasetBoundary } from '@/components/data/DatasetBoundary';
import { ButtonLink, Card, CardHeader, CardRow, DataTable, DeltaBadge, FilterChips, NoticeBanner, Text, type DataTableColumn } from '@/components/ui';
import { rankingKeywordsDataset, type RankedKeyword } from '@/domain/datasets/rankingDatasets';
import type { DatasetValue } from '@/domain/datasets/DatasetDefinition';
import type { rankingOverviewDataset } from '@/domain/datasets/rankingDatasets';
import { routes } from '@/domain/navigation/routes';
import { isOnPageOne, positionBandColor } from '@/domain/rankings/searchClicks';
import { formatNumber, formatVolume } from '@/lib/format/formatters';
import styles from './RankingsOverview.module.scss';
import { useActiveClient } from '../../workspace/ActiveClientProvider';

type Overview = DatasetValue<typeof rankingOverviewDataset>;
type KeywordFilter = 'all' | 'up' | 'down' | 'pageOne' | 'almostThere';

const KEYWORD_FILTERS: readonly { value: KeywordFilter; label: string; matches: (keyword: RankedKeyword) => boolean }[] = [
  { value: 'all', label: 'All', matches: () => true },
  { value: 'up', label: 'Up', matches: (keyword) => keyword.change > 0 },
  { value: 'down', label: 'Down', matches: (keyword) => keyword.change < 0 },
  { value: 'pageOne', label: 'Page one', matches: (keyword) => isOnPageOne(keyword.position) },
  { value: 'almostThere', label: 'Almost there', matches: (keyword) => keyword.position > 10 && keyword.position <= 20 },
];

/** Page-one trend, where keywords sit, the biggest movers and every headline keyword's history. */
export function RankingsOverview({ overview }: { overview: Overview }) {
  const client = useActiveClient();
  const totalRanking = overview.bands.reduce((sum, band) => sum + band.count, 0);
  const pageOneShare = Math.round(((overview.pageOneWeekly.at(-1) ?? 0) / (totalRanking || 1)) * 100);
  return (
    <>
      {overview.alert ? (
        <NoticeBanner
          tone="warning"
          lead="Heads up —"
          action={
            <ButtonLink size="sm" variant="primary" href={routes.clientScreen(client, overview.alert.targetScreen, overview.alert.targetQuery)}>
              {overview.alert.actionLabel} →
            </ButtonLink>
          }
        >
          {overview.alert.text}
        </NoticeBanner>
      ) : null}

      <CardRow>
        <Card grow={1.6} basis={420}>
          <CardHeader title={`Page one over ${overview.weeks.length} weeks`} headline={overview.trendHeadline} />
          <TrendChart
            series={[
              { name: 'On page one', color: 'chart-1', values: overview.pageOneWeekly, filled: true },
              { name: 'Positions 11–20', color: 'chart-4', values: overview.pageTwoWeekly, weight: 'thin' },
            ]}
            labels={overview.weeks}
            events={overview.events}
            height={210}
            insight={overview.trendNote}
          />
        </Card>
        <Card grow={1} basis={300}>
          <CardHeader title="Where your keywords sit" headline={`${pageOneShare}% are on page one.`} />
          <DonutChart
            segments={overview.bands.map((band, index) => ({ label: band.label, value: band.count, color: positionBandColor(index) }))}
            centerLabel="ranking keywords"
            size={160}
          />
        </Card>
      </CardRow>

      <CardRow>
        <MoversCard title="Moving up" movers={overview.movers.up} />
        <MoversCard title="Moving down" movers={overview.movers.down} />
      </CardRow>

      <DatasetBoundary definition={rankingKeywordsDataset} ownerId={client.id}>
        {(value) => <KeywordExplorer keywords={value.items} weeks={value.weeks} />}
      </DatasetBoundary>
    </>
  );
}

function MoversCard({ title, movers }: { title: string; movers: Overview['movers']['up'] }) {
  return (
    <Card grow={1} basis={340}>
      <Text variant="label">{title}</Text>
      <ul className={styles.movers}>
        {movers.map((mover) => (
          <li key={mover.keyword} className={styles.mover}>
            <span className={styles.moverText}>
              <span className={styles.keyword}>{mover.keyword}</span>
              <Text variant="caption">
                #{mover.from} → #{mover.to} · {mover.reason}
              </Text>
            </span>
            <DeltaBadge value={mover.from - mover.to} />
          </li>
        ))}
      </ul>
    </Card>
  );
}

function KeywordExplorer({ keywords, weeks }: { keywords: readonly RankedKeyword[]; weeks: readonly string[] }) {
  const [filter, setFilter] = useState<KeywordFilter>('all');
  const [selectedKeyword, setSelectedKeyword] = useState(keywords[0]?.keyword ?? null);
  const matches = KEYWORD_FILTERS.find((option) => option.value === filter)?.matches ?? (() => true);
  const visible = keywords.filter(matches);
  const selected = keywords.find((keyword) => keyword.keyword === selectedKeyword) ?? keywords[0];

  const columns: DataTableColumn<RankedKeyword>[] = [
    { key: 'position', header: '#', width: '44px', render: (keyword) => <span className={styles.position}>{keyword.position}</span> },
    {
      key: 'keyword',
      header: 'Keyword',
      width: 'minmax(200px, 2fr)',
      render: (keyword) => (
        <>
          <span className={styles.keyword}>{keyword.keyword}</span>
          <Text variant="caption">
            {keyword.rankingUrl} · {formatVolume(keyword.monthlyVolume)}/mo
          </Text>
        </>
      ),
    },
    {
      key: 'change',
      header: '90 days',
      width: '96px',
      render: (keyword) => (keyword.change === 0 ? <Text variant="caption">No change</Text> : <DeltaBadge value={keyword.change} />),
    },
    {
      key: 'trend',
      header: 'Trend',
      width: '100px',
      render: (keyword) => (
        <Sparkline
          values={keyword.weeklyPositions.map((position) => -position)}
          variant="solid"
          color="ink"
          label={`${keyword.keyword} position over 13 weeks`}
        />
      ),
    },
  ];

  return (
    <CardRow align="start">
      <Card padding="list" stacked={false} grow={2} basis={520}>
        <div className={styles.tableToolbar}>
          <Text variant="label">{`${formatNumber(visible.length)} keywords`}</Text>
          <FilterChips options={KEYWORD_FILTERS} value={filter} onChange={setFilter} label="Show keywords" />
        </div>
        <DataTable
          label="Tracked keyword positions"
          columns={columns}
          rows={visible}
          rowKey={(keyword) => keyword.keyword}
          selectedRowKey={selected?.keyword}
          onSelectRow={(keyword) => setSelectedKeyword(keyword.keyword)}
          minWidth={560}
          emptyMessage="No keywords match this filter."
        />
      </Card>
      {selected ? (
        <Card grow={1} basis={320}>
          <Text variant="label">Selected keyword</Text>
          <div className={styles.selectedHeader}>
            <span className={styles.selectedKeyword}>{selected.keyword}</span>
            <span className={styles.selectedPosition}>#{selected.position}</span>
          </div>
          <Text variant="caption">
            {selected.change === 0 ? 'Unchanged in 90 days' : `${selected.change > 0 ? 'Up' : 'Down'} ${Math.abs(selected.change)} places in 90 days`} · Best
            ever #{selected.bestPosition}
          </Text>
          <TrendChart
            series={[
              { name: 'You', color: 'chart-1', values: selected.weeklyPositions },
              { name: 'Best competitor', color: 'chart-4', values: selected.bestCompetitorWeekly, style: 'dashed', weight: 'thin' },
            ]}
            labels={weeks}
            inverted
            format={{ prefix: '#' }}
            minimum={1}
            maximum={Math.max(...selected.weeklyPositions, ...selected.bestCompetitorWeekly) + 2}
            height={170}
          />
          <Text variant="caption">
            Ranking page <span className={styles.url}>{selected.rankingUrl}</span>
          </Text>
        </Card>
      ) : null}
    </CardRow>
  );
}
