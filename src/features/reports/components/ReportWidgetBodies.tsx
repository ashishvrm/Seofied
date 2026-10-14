import { BarList, DonutChart, FunnelChart, TrendChart } from '@/components/charts';
import { HeadlineKpiTiles } from '@/components/data/KpiTile/HeadlineKpiTiles';
import { DeltaBadge, ProgressBar, StatTile, StatTileRow } from '@/components/ui';
import { CITATION_STATUS_INFO, CITATION_STATUSES } from '@/domain/citations/citations';
import type { FunnelOrientation } from '@/domain/funnels/funnel';
import type { ReportData } from '@/domain/reports/reportData';
import { formatCompact, formatNumber } from '@/lib/format/formatters';
import { categoryColor, competitorColor, type PaletteColor } from '@/lib/ui/paletteColor';
import styles from './ReportWidgetBodies.module.scss';

/** What each widget draws, given its slice of the report data. Reports and the dashboard share these. */

type Slice<TKey extends keyof ReportData> = { data: NonNullable<ReportData[TKey]> };

const seriesColor = (index: number): PaletteColor => (index === 0 ? 'chart-1' : competitorColor(index - 1));

export function SummaryBody({ data }: Slice<'summary'>) {
  return data.split(/\n\s*\n/).map((paragraph) => (
    <p key={paragraph.slice(0, 40)} className={styles.paragraph}>
      {paragraph}
    </p>
  ));
}

export function KpisBody({ data }: Slice<'kpis'>) {
  return <HeadlineKpiTiles kpis={data} />;
}

export function VisibilityBody({ data }: Slice<'visibility'>) {
  return (
    <TrendChart
      series={data.series.map((series, index) => ({ name: series.name, color: seriesColor(index), values: series.values, filled: index === 0 }))}
      labels={data.labels}
      format={{ suffix: '%' }}
      height={180}
    />
  );
}

export function RankingsBody({ data }: Slice<'rankings'>) {
  return (
    <>
      <StatTileRow>
        <StatTile label="Moved up" value={formatNumber(data.movedUp)} tone="success" />
        <StatTile label="Moved down" value={formatNumber(data.movedDown)} tone="danger" />
        <StatTile label="New on page one" value={formatNumber(data.pageOneGain)} />
      </StatTileRow>
      <BarList
        label="Keywords by position"
        items={data.bands.map((band, index) => ({ label: band.label, value: band.count, displayValue: formatNumber(band.count), color: seriesColor(index) }))}
      />
      {data.topMovers.length ? (
        <ul className={styles.list}>
          {data.topMovers.map((mover) => (
            <li key={mover.keyword}>
              {mover.keyword}: #{mover.from} → <strong>#{mover.to}</strong>
            </li>
          ))}
        </ul>
      ) : null}
    </>
  );
}

export function SiteHealthBody({ data }: Slice<'siteHealth'>) {
  return (
    <>
      <p className={styles.metricLine}>
        Health score <strong>{Math.round(data.score)}</strong> / 100
      </p>
      <TrendChart
        series={[{ name: 'Health score', color: 'success', values: data.scores, filled: true }]}
        labels={data.labels}
        height={140}
        showLegend={false}
      />
    </>
  );
}

type ReportFunnel = NonNullable<ReportData['funnels']>[number];

export function FunnelBody({ funnel, orientation = 'horizontal' }: { funnel: ReportFunnel; orientation?: FunnelOrientation }) {
  return (
    <>
      {funnel.overallConversion !== null ? (
        <p className={styles.metricLine}>
          <strong>{funnel.overallConversion}%</strong> of the first stage reaches the last
        </p>
      ) : null}
      <FunnelChart
        label={funnel.name}
        orientation={orientation}
        formatCount={formatCompact}
        stages={funnel.stages.map((stage, index) => ({
          name: stage.name,
          value: stage.value,
          displayValue: stage.value === null ? 'No data' : formatCompact(stage.value),
          conversionLabel: stage.conversionFromPrevious === null ? undefined : `${stage.conversionFromPrevious}% carry on`,
          trailing: stage.change === null ? null : <DeltaBadge value={stage.change} suffix="%" />,
          color: categoryColor(index),
        }))}
      />
    </>
  );
}

export function SearchIntentBody({ data }: Slice<'searchIntent'>) {
  return (
    <>
      <BarList
        label="Search clicks by funnel stage"
        items={data.stages.map((stage, index) => ({
          label: stage.label,
          value: stage.clicks,
          displayValue: `${formatCompact(stage.clicks)} · ${stage.share}%`,
          color: categoryColor(index),
        }))}
      />
      <p className={styles.metricLine}>{data.insight}</p>
    </>
  );
}

export function AiAnswersBody({ data }: Slice<'aiAnswers'>) {
  return (
    <>
      <p className={styles.metricLine}>
        Mentioned in <strong>{data.shareOfVoice}%</strong> of tracked AI answers
        {data.change ? ` (${data.change > 0 ? '+' : ''}${data.change} pts)` : ''}
      </p>
      <TrendChart
        series={data.series.map((series, index) => ({ name: series.name, color: seriesColor(index), values: series.values, filled: index === 0 }))}
        labels={data.labels}
        format={{ suffix: '%' }}
        height={150}
      />
    </>
  );
}

export function BusinessProfileBody({ data }: Slice<'businessProfile'>) {
  return <HeadlineKpiTiles kpis={data.kpis} />;
}

export function ReviewsBody({ data }: Slice<'reviews'>) {
  return (
    <>
      <p className={styles.metricLine}>
        {data.averageRating !== null ? (
          <>
            Average rating <strong>{data.averageRating.toFixed(1)} ★</strong> across {formatNumber(data.reviewCount)} reviews
          </>
        ) : (
          'No ratings yet'
        )}
      </p>
      <ul className={styles.distribution}>
        {data.distribution.map(({ stars, share }) => (
          <li key={stars} className={styles.distributionRow}>
            <span>{stars} ★</span>
            <ProgressBar value={share} color={stars > 3 ? 'chart-4' : 'chart-5'} thickness="thin" label={`${stars} star share`} />
            <span>{share}%</span>
          </li>
        ))}
      </ul>
    </>
  );
}

export function CitationsBody({ data }: Slice<'citations'>) {
  return (
    <>
      <p className={styles.metricLine}>
        Consistency score <strong>{data.score}</strong> / 100
      </p>
      <DonutChart
        segments={CITATION_STATUSES.map((status) => ({
          label: CITATION_STATUS_INFO[status].label,
          value: data.counts[status] ?? 0,
          color: CITATION_STATUS_INFO[status].color,
        }))}
        centerLabel="listings"
        size={130}
      />
    </>
  );
}

export function LocalGridBody({ data }: Slice<'localGrid'>) {
  return (
    <BarList
      label="Share of the map in the top 3"
      items={data.rows.map((row) => ({ label: row.keyword, value: row.topThreeShare, displayValue: `${row.topThreeShare}%`, color: 'success' }))}
    />
  );
}

export function LinksBody({ data }: Slice<'links'>) {
  return (
    <>
      <HeadlineKpiTiles kpis={data.kpis} />
      <TrendChart
        series={[
          { name: 'New', color: 'success', values: data.newLinks, filled: true },
          { name: 'Lost', color: 'danger', values: data.lostLinks },
        ]}
        labels={data.labels}
        height={140}
      />
    </>
  );
}

export function ContentBody({ data }: Slice<'content'>) {
  if (!data.items.length) return <p className={styles.muted}>Nothing in progress this period.</p>;
  return (
    <ul className={styles.list}>
      {data.items.map((item) => (
        <li key={item.title}>
          {item.title} · <span className={styles.muted}>{item.stage}</span>
          {item.score !== null ? <span className={styles.muted}> · score {item.score}</span> : null}
        </li>
      ))}
    </ul>
  );
}

export function AdsBody({ data }: Slice<'ads'>) {
  return (
    <DonutChart
      segments={[
        { label: 'Free (organic)', value: data.organicClicks, color: 'chart-1' },
        { label: 'Paid ads', value: data.paidClicks, color: 'chart-4' },
      ]}
      totalLabel={formatCompact(data.organicClicks + data.paidClicks)}
      centerLabel="clicks / month"
      size={130}
    />
  );
}

export function TasksBody({ data }: Slice<'tasks'>) {
  if (!data.completed.length) return <p className={styles.muted}>No tasks were completed in this period.</p>;
  return (
    <ul className={styles.checklist}>
      {data.completed.map((task) => (
        <li key={task}>✓ {task}</li>
      ))}
    </ul>
  );
}

export function NextStepsBody({ data }: Slice<'nextSteps'>) {
  return (
    <ol className={styles.list}>
      {data.map((step) => (
        <li key={step}>{step}</li>
      ))}
    </ol>
  );
}
