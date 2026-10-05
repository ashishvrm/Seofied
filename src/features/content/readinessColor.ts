import type { PaletteColor } from '@/lib/ui/paletteColor';

/** 85+ is ready to publish (green), 60+ is getting there (amber), below that needs work. */
export const READY_TO_PUBLISH_SCORE = 85;

export function readinessColor(score: number): PaletteColor {
  if (score >= READY_TO_PUBLISH_SCORE) return 'success';
  return score >= 60 ? 'chart-4' : 'chart-5';
}
