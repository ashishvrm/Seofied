'use client';

import { DonutChart } from '@/components/charts';
import { DatasetBoundary } from '@/components/data/DatasetBoundary';
import { AccentedText, Card, CardHeader } from '@/components/ui';
import { overviewTrafficBySectionDataset } from '@/domain/datasets/overviewDatasets';
import { formatCompact } from '@/lib/format/formatters';
import type { PaletteColor } from '@/lib/ui/paletteColor';
import { trafficHeadline } from '../overviewHeadlines';

const SECTION_COLORS: readonly PaletteColor[] = ['chart-2', 'chart-3', 'chart-4', 'chart-1', 'chart-5', 'chart-6'];

/** Where search visits land, by site section. */
export function TrafficCard({ clientId }: { clientId: string }) {
  return (
    <Card grow={1} basis={340}>
      <DatasetBoundary definition={overviewTrafficBySectionDataset} ownerId={clientId}>
        {(traffic) => {
          const totalVisits = traffic.sections.reduce((sum, section) => sum + section.monthlyVisits, 0);
          return (
            <>
              <CardHeader title="Where visits come from" headline={<AccentedText {...trafficHeadline(traffic)} />} />
              <DonutChart
                segments={traffic.sections.map((section, index) => ({
                  label: section.name,
                  value: section.monthlyVisits,
                  color: SECTION_COLORS[index % SECTION_COLORS.length],
                }))}
                totalLabel={formatCompact(totalVisits)}
                centerLabel="visits / month"
                size={160}
              />
            </>
          );
        }}
      </DatasetBoundary>
    </Card>
  );
}
