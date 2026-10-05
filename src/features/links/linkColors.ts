import type { PaletteColor } from '@/lib/ui/paletteColor';

/** Strong sites in green, middling in amber, weak or spammy in red. */
export function authorityColor(authority: number): PaletteColor {
  if (authority >= 70) return 'success';
  if (authority >= 30) return 'chart-4';
  return 'danger';
}

/** The reverse for spam scores: clearly toxic in red, suspicious in amber. */
export function toxicityColor(toxicity: number): PaletteColor {
  return toxicity >= 85 ? 'danger' : 'chart-4';
}
