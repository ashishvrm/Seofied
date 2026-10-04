'use client';

import { TrendChart, type TrendSeries } from '@/components/charts';
import { DatasetBoundary } from '@/components/data/DatasetBoundary';
import { AccentedText, Card, CardHeader } from '@/components/ui';
import type { DatasetValue } from '@/domain/datasets/DatasetDefinition';
import { overviewVisibilityTrendDataset } from '@/domain/datasets/overviewDatasets';
import type { PaletteColor } from '@/lib/ui/paletteColor';
import { visibilityHeadline } from '../overviewHeadlines';

const COMPETITOR_COLORS: readonly PaletteColor[] = ['chart-4', 'chart-3', 'chart-6', 'chart-5'];

/** Client and competitor lines over 12 months, plus a dashed 3-month forecast. */
function toSeries(trend: DatasetValue<typeof overviewVisibilityTrendDataset>): TrendSeries[] {
  const forecastPadding = trend.forecastMonths.map(() => null);
  const actualPadding = trend.clientValues.slice(1).map(() => null);
  return [
    { name: 'You', color: 'chart-1', values: [...trend.clientValues, ...forecastPadding], filled: true },
    { name: 'Forecast', color: 'chart-1', values: [...actualPadding, ...trend.forecastValues], style: 'dashed' },
    ...trend.competitors.map((competitor, index) => ({
      name: competitor.domain,
      color: COMPETITOR_COLORS[index % COMPETITOR_COLORS.length],
      values: [...competitor.values, ...forecastPadding],
      weight: 'thin' as const,
    })),
  ];
}

/** Visibility against competitors, with a forecast and the events that moved it. */
export function VisibilityCard({ clientId }: { clientId: string }) {
  return (
    <Card grow={2} basis={480}>
      <DatasetBoundary definition={overviewVisibilityTrendDataset} ownerId={clientId}>
        {(trend) => (
          <>
            <CardHeader title="Visibility" headline={<AccentedText {...visibilityHeadline(trend)} />} />
            <TrendChart
              series={toSeries(trend)}
              labels={[...trend.months, ...trend.forecastMonths]}
              format={{ suffix: '%' }}
              forecastFromIndex={trend.months.length}
              events={trend.events}
              height={230}
              insight={trend.insight}
            />
          </>
        )}
      </DatasetBoundary>
    </Card>
  );
}
