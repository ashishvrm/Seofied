import type { HeadlineKpi } from '@/domain/datasets/datasetSchemas';
import type { PaletteColor } from '@/lib/ui/paletteColor';
import { KpiTile, KpiTileGrid } from './KpiTile';

const DEFAULT_COLORS: readonly PaletteColor[] = ['chart-1', 'chart-2', 'chart-3', 'chart-6'];

/** A row of headline KPIs from a dataset, each in its own color (cycled when there are more KPIs than colors). */
export function HeadlineKpiTiles({ kpis, colors = DEFAULT_COLORS }: { kpis: readonly HeadlineKpi[]; colors?: readonly PaletteColor[] }) {
  return (
    <KpiTileGrid>
      {kpis.map((kpi, index) => (
        <KpiTile
          key={kpi.key}
          label={kpi.label}
          value={kpi.value}
          format={kpi.format}
          change={kpi.change}
          changeSuffix={kpi.changeSuffix}
          lowerIsBetter={kpi.lowerIsBetter}
          note={kpi.note}
          explanation={kpi.explanation}
          trend={kpi.trend}
          color={colors[index % colors.length]}
        />
      ))}
    </KpiTileGrid>
  );
}
