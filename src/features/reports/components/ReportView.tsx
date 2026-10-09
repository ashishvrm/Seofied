import type { ReactNode } from 'react';
import { BarList, DonutChart, FunnelChart, TrendChart } from '@/components/charts';
import { HeadlineKpiTiles } from '@/components/data/KpiTile/HeadlineKpiTiles';
import { Accent, DeltaBadge, ProgressBar, StatTile, StatTileRow } from '@/components/ui';
import { CITATION_STATUS_INFO, CITATION_STATUSES } from '@/domain/citations/citations';
import type { ReportData } from '@/domain/reports/reportData';
import { formatCompact, formatNumber } from '@/lib/format/formatters';
import { categoryColor, competitorColor, type PaletteColor } from '@/lib/ui/paletteColor';
import styles from './ReportView.module.scss';

type ReportViewProps = {
  title: string;
  /** Shown top-left: the client's name (white-label) or the agency's. */
  brand: string;
  /** "Prepared by Northwind Agency", or null when white-labelled. */
  preparedBy: string | null;
  data: ReportData;
};

const seriesColor = (index: number): PaletteColor => (index === 0 ? 'chart-1' : competitorColor(index - 1));

/** A report as the client reads it: every widget that has data, in a printable page. */
export function ReportView({ title, brand, preparedBy, data }: ReportViewProps) {
  return (
    <article className={styles.report}>
      <header className={styles.header}>
        <span className={styles.brand}>{brand}</span>
        {preparedBy ? <span className={styles.preparedBy}>Prepared by {preparedBy}</span> : null}
      </header>
      <h1 className={styles.title}>
        {title} · <Accent>{data.periodLabel}</Accent>
      </h1>
      {data.comparisonLabel ? <p className={styles.comparison}>Changes shown {data.comparisonLabel}</p> : null}

      {data.summary ? (
        <Section title="Summary">
          {data.summary.split(/\n\s*\n/).map((paragraph) => (
            <p key={paragraph.slice(0, 40)} className={styles.paragraph}>
              {paragraph}
            </p>
          ))}
        </Section>
      ) : null}

      {data.kpis ? (
        <Section title="Headline numbers">
          <HeadlineKpiTiles kpis={data.kpis} />
        </Section>
      ) : null}

      {data.visibility ? (
        <Section title="Visibility vs competitors">
          <TrendChart
            series={data.visibility.series.map((series, index) => ({
              name: series.name,
              color: seriesColor(index),
              values: series.values,
              filled: index === 0,
            }))}
            labels={data.visibility.labels}
            format={{ suffix: '%' }}
            height={180}
          />
        </Section>
      ) : null}

      {data.rankings ? (
        <Section title="Keyword gains & losses">
          <StatTileRow>
            <StatTile label="Moved up" value={formatNumber(data.rankings.movedUp)} tone="success" />
            <StatTile label="Moved down" value={formatNumber(data.rankings.movedDown)} tone="danger" />
            <StatTile label="New on page one" value={formatNumber(data.rankings.pageOneGain)} />
          </StatTileRow>
          <BarList
            label="Keywords by position"
            items={data.rankings.bands.map((band, index) => ({
              label: band.label,
              value: band.count,
              displayValue: formatNumber(band.count),
              color: seriesColor(index),
            }))}
          />
          {data.rankings.topMovers.length ? (
            <ul className={styles.list}>
              {data.rankings.topMovers.map((mover) => (
                <li key={mover.keyword}>
                  {mover.keyword}: #{mover.from} → <strong>#{mover.to}</strong>
                </li>
              ))}
            </ul>
          ) : null}
        </Section>
      ) : null}

      {data.siteHealth ? (
        <Section title="Site health">
          <p className={styles.metricLine}>
            Health score <strong>{Math.round(data.siteHealth.score)}</strong> / 100
          </p>
          <TrendChart
            series={[{ name: 'Health score', color: 'success', values: data.siteHealth.scores, filled: true }]}
            labels={data.siteHealth.labels}
            height={140}
            showLegend={false}
          />
        </Section>
      ) : null}

      {data.funnels?.map((funnel) => (
        <Section key={funnel.name} title={funnel.name}>
          {funnel.overallConversion !== null ? (
            <p className={styles.metricLine}>
              <strong>{funnel.overallConversion}%</strong> of the first stage reaches the last
            </p>
          ) : null}
          <FunnelChart
            label={funnel.name}
            stages={funnel.stages.map((stage, index) => ({
              name: stage.name,
              value: stage.value,
              displayValue: stage.value === null ? 'No data' : formatCompact(stage.value),
              conversionLabel: stage.conversionFromPrevious === null ? undefined : `${stage.conversionFromPrevious}% carry on`,
              trailing: stage.change === null ? null : <DeltaBadge value={stage.change} suffix="%" />,
              color: categoryColor(index),
            }))}
          />
        </Section>
      ))}

      {data.searchIntent ? (
        <Section title="Search intent">
          <BarList
            label="Search clicks by funnel stage"
            items={data.searchIntent.stages.map((stage, index) => ({
              label: stage.label,
              value: stage.clicks,
              displayValue: `${formatCompact(stage.clicks)} · ${stage.share}%`,
              color: categoryColor(index),
            }))}
          />
          <p className={styles.metricLine}>{data.searchIntent.insight}</p>
        </Section>
      ) : null}

      {data.aiAnswers ? (
        <Section title="AI answer share of voice">
          <p className={styles.metricLine}>
            Mentioned in <strong>{data.aiAnswers.shareOfVoice}%</strong> of tracked AI answers
            {data.aiAnswers.change ? ` (${data.aiAnswers.change > 0 ? '+' : ''}${data.aiAnswers.change} pts)` : ''}
          </p>
          <TrendChart
            series={data.aiAnswers.series.map((series, index) => ({
              name: series.name,
              color: seriesColor(index),
              values: series.values,
              filled: index === 0,
            }))}
            labels={data.aiAnswers.labels}
            format={{ suffix: '%' }}
            height={150}
          />
        </Section>
      ) : null}

      {data.businessProfile ? (
        <Section title="Business Profile actions">
          <HeadlineKpiTiles kpis={data.businessProfile.kpis} />
        </Section>
      ) : null}

      {data.reviews ? (
        <Section title="Reviews & rating">
          <p className={styles.metricLine}>
            {data.reviews.averageRating !== null ? (
              <>
                Average rating <strong>{data.reviews.averageRating.toFixed(1)} ★</strong> across {formatNumber(data.reviews.reviewCount)} reviews
              </>
            ) : (
              'No ratings yet'
            )}
          </p>
          <ul className={styles.distribution}>
            {data.reviews.distribution.map(({ stars, share }) => (
              <li key={stars} className={styles.distributionRow}>
                <span>{stars} ★</span>
                <ProgressBar value={share} color={stars > 3 ? 'chart-4' : 'chart-5'} thickness="thin" label={`${stars} star share`} />
                <span>{share}%</span>
              </li>
            ))}
          </ul>
        </Section>
      ) : null}

      {data.citations ? (
        <Section title="Citation consistency">
          <p className={styles.metricLine}>
            Consistency score <strong>{data.citations.score}</strong> / 100
          </p>
          <DonutChart
            segments={CITATION_STATUSES.map((status) => ({
              label: CITATION_STATUS_INFO[status].label,
              value: data.citations?.counts[status] ?? 0,
              color: CITATION_STATUS_INFO[status].color,
            }))}
            centerLabel="listings"
            size={130}
          />
        </Section>
      ) : null}

      {data.localGrid ? (
        <Section title="Local rank coverage · top 3">
          <BarList
            label="Share of the map in the top 3"
            items={data.localGrid.rows.map((row) => ({
              label: row.keyword,
              value: row.topThreeShare,
              displayValue: `${row.topThreeShare}%`,
              color: 'success',
            }))}
          />
        </Section>
      ) : null}

      {data.links ? (
        <Section title="New & lost links">
          <HeadlineKpiTiles kpis={data.links.kpis} />
          <TrendChart
            series={[
              { name: 'New', color: 'success', values: data.links.newLinks, filled: true },
              { name: 'Lost', color: 'danger', values: data.links.lostLinks },
            ]}
            labels={data.links.labels}
            height={140}
          />
        </Section>
      ) : null}

      {data.content ? (
        <Section title="Content in progress">
          {data.content.items.length ? (
            <ul className={styles.list}>
              {data.content.items.map((item) => (
                <li key={item.title}>
                  {item.title} · <span className={styles.muted}>{item.stage}</span>
                  {item.score !== null ? <span className={styles.muted}> · score {item.score}</span> : null}
                </li>
              ))}
            </ul>
          ) : (
            <p className={styles.muted}>Nothing in progress this period.</p>
          )}
        </Section>
      ) : null}

      {data.ads ? (
        <Section title="Paid vs free clicks">
          <DonutChart
            segments={[
              { label: 'Free (organic)', value: data.ads.organicClicks, color: 'chart-1' },
              { label: 'Paid ads', value: data.ads.paidClicks, color: 'chart-4' },
            ]}
            totalLabel={formatCompact(data.ads.organicClicks + data.ads.paidClicks)}
            centerLabel="clicks / month"
            size={130}
          />
        </Section>
      ) : null}

      {data.tasks ? (
        <Section title="Work completed">
          {data.tasks.completed.length ? (
            <ul className={styles.checklist}>
              {data.tasks.completed.map((task) => (
                <li key={task}>✓ {task}</li>
              ))}
            </ul>
          ) : (
            <p className={styles.muted}>No tasks were completed in this period.</p>
          )}
        </Section>
      ) : null}

      {data.nextSteps ? (
        <Section title="Plan for next period">
          <ol className={styles.list}>
            {data.nextSteps.map((step) => (
              <li key={step}>{step}</li>
            ))}
          </ol>
        </Section>
      ) : null}
    </article>
  );
}

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className={styles.section}>
      <h2 className={styles.sectionTitle}>{title}</h2>
      {children}
    </section>
  );
}
