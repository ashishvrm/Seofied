/**
 * Theme-aware colors that data can refer to by name (a topic's color, a chart series, a status).
 * Domain models carry these names, never raw CSS, so both themes stay correct.
 */
export const PALETTE_COLORS = ['chart-1', 'chart-2', 'chart-3', 'chart-4', 'chart-5', 'chart-6', 'success', 'danger', 'muted', 'border-strong', 'ink'] as const;

export type PaletteColor = (typeof PALETTE_COLORS)[number];

const CSS_VARIABLE_BY_COLOR: Record<PaletteColor, string> = {
  'chart-1': 'var(--chart-1)',
  'chart-2': 'var(--chart-2)',
  'chart-3': 'var(--chart-3)',
  'chart-4': 'var(--chart-4)',
  'chart-5': 'var(--chart-5)',
  'chart-6': 'var(--chart-6)',
  success: 'var(--color-success)',
  danger: 'var(--color-danger)',
  muted: 'var(--color-text-muted)',
  'border-strong': 'var(--color-border-strong)',
  ink: 'var(--color-ink)',
};

export function paletteColorValue(color: PaletteColor): string {
  return CSS_VARIABLE_BY_COLOR[color];
}

/** The order chart colors are handed to categories (sections, topics), so the same data looks the same everywhere. */
export const CATEGORY_COLORS: readonly PaletteColor[] = ['chart-2', 'chart-3', 'chart-4', 'chart-1', 'chart-5', 'chart-6'];

export function categoryColor(index: number): PaletteColor {
  return CATEGORY_COLORS[index % CATEGORY_COLORS.length];
}
