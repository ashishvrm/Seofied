import type { RadarSeries } from '../chartTypes';

const CENTER = 50;
const RADIUS = 34;
const LABEL_RADIUS = RADIUS + 12;
const RING_FRACTIONS = [0.25, 0.5, 0.75, 1];

export type Point = { x: number; y: number };

/** Geometry for a radar chart drawn in a 100×100 SVG view box. */
export class RadarChartModel {
  constructor(
    private readonly axes: readonly string[],
    private readonly maximum: number,
  ) {}

  private angleOf(axisIndex: number): number {
    return ((-90 + (axisIndex * 360) / Math.max(this.axes.length, 1)) * Math.PI) / 180;
  }

  pointFor(axisIndex: number, value: number): Point {
    const radius = (RADIUS * Math.max(0, Math.min(value, this.maximum))) / this.maximum;
    const angle = this.angleOf(axisIndex);
    return { x: CENTER + radius * Math.cos(angle), y: CENTER + radius * Math.sin(angle) };
  }

  /** Where an axis label sits, in percent of the chart box. */
  labelPosition(axisIndex: number): Point {
    const angle = this.angleOf(axisIndex);
    return { x: CENTER + LABEL_RADIUS * Math.cos(angle), y: CENTER + LABEL_RADIUS * Math.sin(angle) };
  }

  gridPath(): string {
    const rings = RING_FRACTIONS.map((fraction) => this.closedPath(this.axes.map((_, index) => this.pointFor(index, this.maximum * fraction))));
    return rings.join(' ');
  }

  spokesPath(): string {
    return this.axes
      .map((_, index) => {
        const tip = this.pointFor(index, this.maximum);
        return `M${CENTER} ${CENTER} L${tip.x.toFixed(2)} ${tip.y.toFixed(2)}`;
      })
      .join(' ');
  }

  polygonPoints(series: RadarSeries): string {
    return series.values
      .map((value, index) => {
        const point = this.pointFor(index, value);
        return `${point.x.toFixed(2)},${point.y.toFixed(2)}`;
      })
      .join(' ');
  }

  /** A series' value on one axis, or its average across all axes. */
  summaryValue(series: RadarSeries, axisIndex: number | null): number {
    if (axisIndex !== null) return Math.round(series.values[axisIndex] ?? 0);
    return Math.round(series.values.reduce((total, value) => total + value, 0) / Math.max(series.values.length, 1));
  }

  private closedPath(points: Point[]): string {
    return points.map((point, index) => `${index ? 'L' : 'M'}${point.x.toFixed(2)} ${point.y.toFixed(2)}`).join(' ') + ' Z';
  }
}
