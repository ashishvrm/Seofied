'use client';

import { usePathname } from 'next/navigation';
import { isAppScreen, type AppScreen } from '@/domain/navigation/screens';

/** Which screen the URL shows: /portfolio, /settings or /clients/[id]/[screen]. */
export function useCurrentScreen(): AppScreen {
  const segments = (usePathname() ?? '').split('/').filter(Boolean);
  const candidate = segments[0] === 'clients' ? segments[2] : segments[0];
  return candidate && isAppScreen(candidate) ? candidate : 'portfolio';
}
