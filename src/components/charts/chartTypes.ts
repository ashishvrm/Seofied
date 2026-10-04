import type { PaletteColor } from '@/lib/ui/paletteColor';

/** One line in a TrendChart. Nulls leave gaps (e.g. a forecast that starts later). */
export type TrendSeries = {
  name: string;
  color: PaletteColor;
  values: readonly (number | null)[];
  style?: 'solid' | 'dashed';
  weight?: 'regular' | 'thin';
  /** Shades the area under the line. */
  filled?: boolean;
};

/** A labelled moment marked on a trend's x-axis ("Sep 21 release"). */
export type ChartEvent = { index: number; label: string };

/** One polygon in a RadarChart: a value per axis. */
export type RadarSeries = { name: string; color: PaletteColor; values: readonly number[]; style?: 'solid' | 'dashed' };

/** One slice of a DonutChart. */
export type DonutSegment = { label: string; value: number; color: PaletteColor };

/** How chart values are written in tooltips and axes. */
export type ValueFormat = { prefix?: string; suffix?: string };
