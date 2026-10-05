import type { TrendSeries, ValueFormat } from '../chartTypes';

/** SVG drawing width; the chart stretches it horizontally with preserveAspectRatio="none". */
export const TREND_VIEW_WIDTH = 1000;
const GRID_STEPS = 4;
const MAX_X_LABELS = 8;
const HEADROOM = 0.12;

export type TrendChartOptions = {
  height: number;
  /** Lower values are better (e.g. ranking position): the axis is flipped. */
  inverted?: boolean;
  minimum?: number;
  maximum?: number;
  format?: ValueFormat;
};

export type DrawnSeries = { series: TrendSeries; linePoints: string; areaPoints: string | null };
export type GridLine = { offsetPercent: number; label: string };

/** Turns trend series into drawable geometry: scale, gridlines, axis labels and SVG points. */
export class TrendChartModel {
  readonly pointCount: number;
  private readonly lowest: number;
  private readonly highest: number;

  constructor(
    private readonly series: readonly TrendSeries[],
    private readonly labels: readonly string[],
    private readonly options: TrendChartOptions,
  ) {
    this.pointCount = Math.max(labels.length, series[0]?.values.length ?? 0, 1);
    const values = series.flatMap((entry) => entry.values.filter((value): value is number => value !== null));
    const dataMinimum = values.length ? Math.min(...values) : 0;
    const dataMaximum = values.length ? Math.max(...values) : 1;
    const padding = (dataMaximum - dataMinimum) * HEADROOM || 1;
    let lowest = options.minimum ?? dataMinimum - padding;
    if (options.minimum === undefined && dataMinimum >= 0 && lowest < 0) lowest = 0;
    const highest = options.maximum ?? dataMaximum + padding;
    const isAutoScaled = options.minimum === undefined && options.maximum === undefined && !options.inverted;
    [this.lowest, this.highest] = isAutoScaled ? TrendChartModel.roundAxis(lowest, highest) : [lowest, highest];
  }

  /** Widens [lowest, highest] so gridlines land on round numbers (8,000 · 9,000 … not 9,261). */
  private static roundAxis(lowest: number, highest: number): [number, number] {
    let step = TrendChartModel.niceStep((highest - lowest) / GRID_STEPS);
    let start = Math.floor(lowest / step) * step;
    while (start + step * GRID_STEPS < highest) {
      step = TrendChartModel.niceStep(step * 1.01);
      start = Math.floor(lowest / step) * step;
    }
    if (lowest >= 0 && start < 0) start = 0;
    return [start, start + step * GRID_STEPS];
  }

  /** The smallest of 1, 2, 2.5 or 5 × 10ⁿ at or above `rough`. */
  private static niceStep(rough: number): number {
    if (rough <= 0) return 1;
    const magnitude = 10 ** Math.floor(Math.log10(rough));
    const multiplier = [1, 2, 2.5, 5, 10].find((candidate) => candidate * magnitude >= rough) ?? 10;
    return multiplier * magnitude;
  }

  /** Horizontal centre of point `index`, as a percentage of the plot width. */
  xPercent(index: number): number {
    return ((index + 0.5) / this.pointCount) * 100;
  }

  /** Vertical position of a value, as a fraction of the plot height from the top. */
  yFraction(value: number): number {
    const fraction = (value - this.lowest) / (this.highest - this.lowest || 1);
    return this.options.inverted ? fraction : 1 - fraction;
  }

  drawSeries(): DrawnSeries[] {
    const height = this.options.height;
    return this.series.map((entry) => {
      const points: string[] = [];
      let firstIndex = -1;
      let lastIndex = -1;
      entry.values.forEach((value, index) => {
        if (value === null) return;
        points.push(`${((this.xPercent(index) / 100) * TREND_VIEW_WIDTH).toFixed(1)},${(this.yFraction(value) * height).toFixed(1)}`);
        if (firstIndex < 0) firstIndex = index;
        lastIndex = index;
      });
      const linePoints = points.join(' ');
      const areaPoints =
        entry.filled && points.length
          ? `${linePoints} ${((this.xPercent(lastIndex) / 100) * TREND_VIEW_WIDTH).toFixed(1)},${height} ${((this.xPercent(firstIndex) / 100) * TREND_VIEW_WIDTH).toFixed(1)},${height}`
          : null;
      return { series: entry, linePoints, areaPoints };
    });
  }

  gridLines(): GridLine[] {
    return Array.from({ length: GRID_STEPS + 1 }, (_, step) => {
      const value = this.lowest + ((this.highest - this.lowest) * step) / GRID_STEPS;
      const label = this.options.inverted ? `${this.options.format?.prefix ?? ''}${Math.max(1, Math.round(value))}` : this.formatValue(value);
      return { offsetPercent: this.yFraction(value) * 100, label };
    });
  }

  /** Every label would crowd the axis: show about eight, always including the last. */
  xAxisLabels(): string[] {
    const step = Math.ceil(this.pointCount / MAX_X_LABELS);
    return Array.from({ length: this.pointCount }, (_, index) => ((this.pointCount - 1 - index) % step === 0 ? (this.labels[index] ?? '') : ''));
  }

  label(index: number): string {
    return this.labels[index] ?? '';
  }

  formatValue(value: number | null): string {
    if (value === null) return '—';
    const magnitude = Math.abs(value);
    const rounded =
      magnitude >= 10_000
        ? `${Math.round(value / 1000)}K`
        : magnitude >= 1000
          ? Math.round(value).toLocaleString('en-US')
          : String(Math.round(value * 10) / 10);
    return `${this.options.format?.prefix ?? ''}${rounded}${this.options.format?.suffix ?? ''}`;
  }
}
