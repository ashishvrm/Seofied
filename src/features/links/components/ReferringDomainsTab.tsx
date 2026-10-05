'use client';

import { DonutChart, TrendChart } from '@/components/charts';
import { Accent, Card, CardHeader, CardRow, DataTable, ProgressBar, Text, type DataTableColumn } from '@/components/ui';
import type { DatasetValue } from '@/domain/datasets/DatasetDefinition';
import type { linkProfileDataset, ReferringDomain } from '@/domain/datasets/linkDatasets';
import { formatChange, formatNumber } from '@/lib/format/formatters';
import { categoryColor } from '@/lib/ui/paletteColor';
import { authorityColor } from '../linkColors';
import styles from './ReferringDomainsTab.module.scss';

type LinkProfile = DatasetValue<typeof linkProfileDataset>;

const COLUMNS: DataTableColumn<ReferringDomain>[] = [
  { key: 'domain', header: 'Domain', width: 'minmax(180px, 1.6fr)', render: (domain) => <span className={styles.domain}>{domain.domain}</span> },
  {
    key: 'authority',
    header: 'Authority',
    width: '140px',
    render: (domain) => (
      <span className={styles.authority}>
        <span className={styles.authorityValue}>{domain.authority}</span>
        <ProgressBar value={domain.authority} thickness="thin" color={authorityColor(domain.authority)} />
      </span>
    ),
  },
  { key: 'links', header: 'Links', width: '70px', align: 'end', render: (domain) => formatNumber(domain.links) },
  { key: 'follow', header: 'Follow', width: '70px', align: 'end', render: (domain) => `${domain.followPercent}%` },
  { key: 'type', header: 'Type', width: '100px', render: (domain) => <Text variant="caption">{domain.siteType}</Text> },
  { key: 'seen', header: 'First seen', width: '90px', render: (domain) => <Text variant="caption">{domain.firstSeen}</Text> },
];

/** Which sites link to the client, how that's grown, and how strong they are. */
export function ReferringDomainsTab({ profile, domains }: { profile: LinkProfile; domains: readonly ReferringDomain[] }) {
  const series = profile.referringDomainsByMonth;
  const growth = (series.at(-1) ?? 0) - (series[0] ?? 0);
  const totalDomains = profile.authorityBands.reduce((total, band) => total + band.domains, 0);

  return (
    <>
      <CardRow>
        <Card grow={1.6} basis={420}>
          <CardHeader
            title={`Referring domains · ${profile.months.length} months`}
            headline={
              <>
                <Accent>{formatChange(growth)}</Accent> sites this year.
              </>
            }
          />
          <TrendChart series={[{ name: 'Referring domains', color: 'chart-1', values: series, filled: true }]} labels={profile.months} height={180} />
        </Card>
        <Card grow={1} basis={300}>
          <CardHeader title="By authority" />
          <DonutChart
            segments={profile.authorityBands.map((band, index) => ({
              label: band.label,
              value: band.domains,
              color: index === profile.authorityBands.length - 1 ? 'border-strong' : categoryColor(index),
            }))}
            totalLabel={formatNumber(totalDomains)}
            centerLabel="linking sites"
            size={150}
          />
        </Card>
      </CardRow>
      <Card padding="list" stacked={false}>
        <div className={styles.tableHeader}>
          <Text variant="label">Top referring domains</Text>
        </div>
        <DataTable label="Top referring domains" columns={COLUMNS} rows={domains} rowKey={(domain) => domain.domain} minWidth={700} />
      </Card>
    </>
  );
}
