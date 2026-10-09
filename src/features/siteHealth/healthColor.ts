import type { PaletteColor } from '@/lib/ui/paletteColor';

/** Health scores: green from 80, amber from 60, red below. */
export function healthColor(score: number): PaletteColor {
  if (score >= 80) return 'success';
  return score >= 60 ? 'chart-4' : 'danger';
}
