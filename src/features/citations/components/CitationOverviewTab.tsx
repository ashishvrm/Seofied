import { DonutChart, TrendChart } from '@/components/charts';
import { Accent, Card, CardHeader, CardRow, ProgressBar, StatTile, StatTileRow, Text } from '@/components/ui';
import {
  CITATION_STATUS_INFO,
  CITATION_STATUSES,
  consistencyScore,
  countByStatus,
  needsFix,
  type BusinessLocation,
  type CitationCampaign,
  type DirectoryListing,
} from '@/domain/citations/citations';
import type { PaletteColor } from '@/lib/ui/paletteColor';
import styles from './CitationOverviewTab.module.scss';

type ConsistencyHistory = { months: readonly string[]; scores: readonly number[] };

type CitationOverviewTabProps = {
  locations: readonly BusinessLocation[];
  listings: readonly DirectoryListing[];
  campaigns: readonly CitationCampaign[];
  history: ConsistencyHistory | undefined;
  onOpenLocation: (locationId: string) => void;
};

/** Scores on this scale read as healthy, fair or poor. */
export function consistencyColor(score: number): PaletteColor {
  if (score >= 80) return 'success';
  if (score >= 60) return 'chart-4';
  return 'danger';
}

/** How consistent the listings are overall, how that has moved, and each location's score. */
export function CitationOverviewTab({ locations, listings, campaigns, history, onOpenLocation }: CitationOverviewTabProps) {
  const score = consistencyScore(listings);
  const counts = countByStatus(listings);
  const currentMonth = new Date().toLocaleString('en-US', { month: 'short' });
  const firstScore = history?.scores[0];

  return (
    <>
      <StatTileRow>
        <StatTile label="Consistency score" value={score} tone={score >= 80 ? 'success' : score < 60 ? 'danger' : 'default'} />
        <StatTile label="Accurate listings" value={counts.accurate} />
        <StatTile label="Need fixing" value={listings.filter(needsFix).length} tone="danger" />
        <StatTile label="Active campaigns" value={campaigns.filter((campaign) => campaign.status === 'in_progress').length} />
      </StatTileRow>

      <CardRow>
        <Card grow={1.6} basis={420}>
          <CardHeader
            title="Consistency · 12 months"
            headline={
              firstScore !== undefined ? (
                <>
                  {score >= firstScore ? 'Up' : 'Down'} from {firstScore} to <Accent>{score}</Accent>.
                </>
              ) : undefined
            }
          />
          {history ? (
            <TrendChart
              series={[{ name: 'Consistency', color: 'success', values: [...history.scores, score], filled: true }]}
              labels={[...history.months, currentMonth]}
              minimum={0}
              maximum={100}
              height={190}
              showLegend={false}
            />
          ) : (
            <Text variant="caption">The trend appears after the first monthly audit.</Text>
          )}
        </Card>
        <Card grow={1} basis={280}>
          <CardHeader title={`Listing status · ${locations.length === 1 ? locations[0].name : 'all locations'}`} />
          <DonutChart
            segments={CITATION_STATUSES.map((status) => ({
              label: CITATION_STATUS_INFO[status].label,
              value: counts[status],
              color: CITATION_STATUS_INFO[status].color,
            }))}
            centerLabel="listings"
            size={150}
          />
        </Card>
      </CardRow>

      <Card>
        <CardHeader title="Locations" description="Open a location to see every directory and fix what’s wrong." />
        <div className={styles.locations}>
          {locations.map((location) => {
            const locationScore = consistencyScore(listings.filter((listing) => listing.locationId === location.id));
            const openIssues = listings.filter((listing) => listing.locationId === location.id && needsFix(listing)).length;
            return (
              <button key={location.id} type="button" className={styles.location} onClick={() => onOpenLocation(location.id)}>
                <span className={styles.locationHeader}>
                  <span className={styles.locationName}>{location.name}</span>
                  <span className={styles.locationScore}>{locationScore}</span>
                </span>
                <ProgressBar value={locationScore} color={consistencyColor(locationScore)} thickness="thin" label={`${location.name} consistency`} />
                <Text variant="caption">{location.address}</Text>
                <Text variant="meta">{openIssues ? `${openIssues} to fix` : 'All accurate'}</Text>
              </button>
            );
          })}
        </div>
      </Card>
    </>
  );
}
