import type { PaletteColor } from '@/lib/ui/paletteColor';
import { PALETTE_COLORS } from '@/lib/ui/paletteColor';
import type { AppScreen } from '../navigation/screens';

export type WorkspaceNotification = {
  id: string;
  clientId: string | null;
  title: string;
  sourceLabel: string;
  targetScreen: AppScreen;
  accent: PaletteColor;
  createdAt: string;
  isRead: boolean;
};

export function toPaletteColor(value: string, fallback: PaletteColor = 'chart-2'): PaletteColor {
  return (PALETTE_COLORS as readonly string[]).includes(value) ? (value as PaletteColor) : fallback;
}
