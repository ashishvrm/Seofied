import { BarList, DonutChart, TrendChart } from '@/components/charts';
import { Accent, ButtonLink, Card, CardHeader, DeltaBadge, Text } from '@/components/ui';
import type { listingAccuracyDataset, MarketRank, reviewRatingTrendDataset } from '@/domain/datasets/localDatasets';
import type { DatasetValue } from '@/domain/datasets/DatasetDefinition';
import { rankBand } from '@/domain/local/RankGrid';
import { routes } from '@/domain/navigation/routes';
import { pluralize } from '@/lib/format/formatters';
import styles from './LocalInsights.module.scss';
import { RANK_BAND_COLORS } from './RankMapCard';

/** Bars shrink as the rank number grows, so a better rank reads as a longer bar. */
const rankBarLength = (averageRank: number) => Math.max(8, 100 - averageRank * 10);

export function MarketRanksCard({ markets, insight }: { markets: readonly MarketRank[]; insight: string }) {
  return (
    <Card grow={1} basis={300}>
      <CardHeader title="Average rank by city" />
      <BarList
        label="Average map rank by city"
        items={markets.map((market) => ({
          label: market.city,
          value: rankBarLength(market.averageRank),
          displayValue: `#${market.averageRank.toFixed(1)}`,
          color: RANK_BAND_COLORS[rankBand(Math.round(market.averageRank))],
          trailing: <DeltaBadge value={market.change} />,
        }))}
      />
      <p className={styles.insight}>{insight}</p>
    </Card>
  );
}

type ListingAccuracy = DatasetValue<typeof listingAccuracyDataset>;

export function ListingAccuracyCard({ accuracy, clientId }: { accuracy: ListingAccuracy; clientId: string }) {
  const needAttention = accuracy.inconsistent + accuracy.missing;
  return (
    <Card grow={1} basis={300}>
      <CardHeader
        title="Directory listings"
        headline={
          needAttention > 0 ? (
            <>
              <Accent>{needAttention}</Accent> {needAttention === 1 ? 'listing needs' : 'listings need'} attention.
            </>
          ) : (
            <>
              Every listing is <Accent>accurate.</Accent>
            </>
          )
        }
      />
      <DonutChart
        segments={[
          { label: 'Accurate', value: accuracy.accurate, color: 'success' },
          { label: 'Inconsistent', value: accuracy.inconsistent, color: 'chart-4' },
          { label: 'Missing', value: accuracy.missing, color: 'chart-5' },
        ]}
        centerLabel="listings"
        size={150}
      />
      {needAttention > 0 ? (
        <ButtonLink variant="primary" size="sm" href={routes.clientScreen(clientId, 'citations', { tab: 'cleanup' })}>
          Fix {pluralize(needAttention, 'listing')}
        </ButtonLink>
      ) : null}
    </Card>
  );
}

type ReviewRatingTrend = DatasetValue<typeof reviewRatingTrendDataset>;

export function ReviewRatingCard({ trend, clientId }: { trend: ReviewRatingTrend; clientId: string }) {
  const first = trend.ratings[0] ?? 0;
  const latest = trend.ratings.at(-1) ?? 0;
  return (
    <Card grow={1.6} basis={420}>
      <CardHeader
        title="Average review rating"
        headline={
          <>
            {latest >= first ? 'Up' : 'Down'} to <Accent>{latest.toFixed(2)}</Accent> from {first.toFixed(2)}.
          </>
        }
        action={
          <ButtonLink size="sm" href={routes.clientScreen(clientId, 'gbp', { tab: 'reviews' })}>
            Reply to reviews
          </ButtonLink>
        }
      />
      <TrendChart
        series={[{ name: 'Average rating', color: 'chart-4', values: trend.ratings, filled: true }]}
        labels={trend.months}
        minimum={Math.floor(Math.min(...trend.ratings) * 10) / 10 - 0.1}
        maximum={Math.ceil(Math.max(...trend.ratings) * 10) / 10 + 0.1}
        height={180}
        insight={trend.insight}
      />
      <Text variant="caption">Ratings come from every connected business profile.</Text>
    </Card>
  );
}
