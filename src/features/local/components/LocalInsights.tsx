import { BarList, DonutChart, TrendChart } from '@/components/charts';
import { Accent, ButtonLink, Card, CardHeader, DeltaBadge, Text } from '@/components/ui';
import { CITATION_STATUS_INFO, CITATION_STATUSES, countByStatus, needsFix, type DirectoryListing } from '@/domain/citations/citations';
import type { MarketRank, reviewRatingTrendDataset } from '@/domain/datasets/localDatasets';
import type { DatasetValue } from '@/domain/datasets/DatasetDefinition';
import { rankBand } from '@/domain/local/RankGrid';
import { routes } from '@/domain/navigation/routes';
import { pluralize } from '@/lib/format/formatters';
import styles from './LocalInsights.module.scss';
import { RANK_BAND_COLORS } from './RankMapCard';
import { useActiveClient } from '../../workspace/ActiveClientProvider';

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

/** How the client's locations are listed across directories, from the latest audit. */
export function ListingAccuracyCard({ listings }: { listings: readonly DirectoryListing[] }) {
  const client = useActiveClient();
  const counts = countByStatus(listings);
  const needAttention = listings.filter(needsFix).length;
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
      {listings.length ? (
        <DonutChart
          segments={CITATION_STATUSES.map((status) => ({
            label: CITATION_STATUS_INFO[status].label,
            value: counts[status],
            color: CITATION_STATUS_INFO[status].color,
          }))}
          centerLabel="listings"
          size={150}
        />
      ) : (
        <Text variant="caption">No locations are being audited yet. Add one in Citations.</Text>
      )}
      <ButtonLink
        variant={needAttention > 0 ? 'primary' : 'secondary'}
        size="sm"
        href={routes.clientScreen(client, 'citations', { tab: needAttention > 0 ? 'audit' : 'locations' })}
      >
        {needAttention > 0 ? `Fix ${pluralize(needAttention, 'listing')}` : 'Open Citations'}
      </ButtonLink>
    </Card>
  );
}

type ReviewRatingTrend = DatasetValue<typeof reviewRatingTrendDataset>;

export function ReviewRatingCard({ trend }: { trend: ReviewRatingTrend }) {
  const client = useActiveClient();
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
          <ButtonLink size="sm" href={routes.clientScreen(client, 'gbp', { tab: 'reviews' })}>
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
