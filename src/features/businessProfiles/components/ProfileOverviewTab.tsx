import { DonutChart, TrendChart } from '@/components/charts';
import { HeadlineKpiTiles } from '@/components/data/KpiTile/HeadlineKpiTiles';
import { Card, CardHeader, CardRow, DataTable, EmptyState, ProgressBar, Text, type DataTableColumn } from '@/components/ui';
import type { AttentionItem, AttentionTab } from '@/domain/businessProfiles/attentionItems';
import type { BusinessListing } from '@/domain/businessProfiles/businessListings';
import type { ProfilePerformance } from '@/domain/datasets/businessProfileDatasets';
import { formatCompact, formatNumber } from '@/lib/format/formatters';
import styles from './ProfileOverviewTab.module.scss';

type ProfileOverviewTabProps = {
  performance: ProfilePerformance | undefined;
  /** The location being shown, or null for all locations. */
  scopeLabel: string | null;
  listings: readonly BusinessListing[];
  attention: readonly AttentionItem[];
  locationName: (locationId: string | null) => string;
  onOpenTab: (tab: AttentionTab) => void;
};

const THOUSAND = 1000;

/** How people find the profiles and what they do next, what needs attention, and each listing's health. */
export function ProfileOverviewTab({ performance, scopeLabel, listings, attention, locationName, onOpenTab }: ProfileOverviewTabProps) {
  const columns: DataTableColumn<BusinessListing>[] = [
    { key: 'name', header: 'Listing', width: 'minmax(200px, 1.6fr)', render: (listing) => <span className={styles.name}>{listing.name}</span> },
    { key: 'location', header: 'Location', width: 'minmax(140px, 1fr)', render: (listing) => locationName(listing.locationId) },
    { key: 'rating', header: 'Rating', width: '80px', align: 'end', render: (listing) => (listing.reviewCount ? `★ ${listing.rating.toFixed(1)}` : '—') },
    { key: 'reviews', header: 'Reviews', width: '90px', align: 'end', render: (listing) => formatNumber(listing.reviewCount) },
    {
      key: 'health',
      header: 'Profile health',
      width: '170px',
      render: (listing) => (
        <span className={styles.health}>
          <span className={styles.healthValue}>{listing.healthScore}</span>
          <ProgressBar
            value={listing.healthScore}
            color={listing.healthScore >= 85 ? 'success' : listing.healthScore >= 70 ? 'chart-4' : 'danger'}
            thickness="thin"
            label={`${listing.name} health`}
            className={styles.healthBar}
          />
        </span>
      ),
    },
  ];

  return (
    <>
      {performance ? (
        <>
          <HeadlineKpiTiles kpis={scopeLabel ? performance.kpis.map((kpi) => ({ ...kpi, note: scopeLabel })) : performance.kpis} />
          <CardRow>
            <Card grow={1.6} basis={420}>
              <CardHeader title="How people find you · thousands of views" />
              <TrendChart
                series={[
                  { name: 'Found on Search', color: 'chart-1', values: performance.viewsFromSearch.map((views) => views / THOUSAND), filled: true },
                  { name: 'Found on Maps', color: 'chart-3', values: performance.viewsFromMaps.map((views) => views / THOUSAND) },
                ]}
                labels={performance.months}
                format={{ suffix: 'K' }}
                height={190}
              />
            </Card>
            <Card grow={1} basis={280}>
              <CardHeader title="What they do next" />
              <DonutChart
                segments={[
                  { label: 'Website clicks', value: performance.actions.websiteClicks, color: 'chart-1' },
                  { label: 'Calls', value: performance.actions.calls, color: 'chart-3' },
                  { label: 'Directions', value: performance.actions.directions, color: 'chart-4' },
                  { label: 'Bookings', value: performance.actions.bookings, color: 'chart-6' },
                ]}
                totalLabel={formatCompact(
                  performance.actions.websiteClicks + performance.actions.calls + performance.actions.directions + performance.actions.bookings,
                )}
                centerLabel="actions / month"
                size={150}
              />
            </Card>
          </CardRow>
        </>
      ) : scopeLabel ? (
        <Card>
          <EmptyState message={`No performance numbers for ${scopeLabel} yet — they arrive with the Business Profile sync.`} />
        </Card>
      ) : null}

      <CardRow align="start">
        <Card grow={1} basis={300}>
          <CardHeader title="Needs attention" />
          {attention.length ? (
            <ul className={styles.attention}>
              {attention.map((item) => (
                <li key={item.message}>
                  <button type="button" className={styles.attentionItem} onClick={() => onOpenTab(item.tab)}>
                    <span>{item.message}</span>
                    <span aria-hidden="true">→</span>
                  </button>
                </li>
              ))}
            </ul>
          ) : (
            <Text variant="caption">Nothing needs attention right now.</Text>
          )}
        </Card>
        <Card grow={2} basis={480} padding="list" stacked={false}>
          <div className={styles.tableHeader}>
            <CardHeader title="Listings" />
          </div>
          <DataTable
            label="Listings"
            columns={columns}
            rows={listings}
            rowKey={(listing) => listing.id}
            minWidth={680}
            emptyMessage="No listings connected yet."
          />
        </Card>
      </CardRow>
    </>
  );
}
