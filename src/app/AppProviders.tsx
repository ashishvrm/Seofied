'use client';

import type { ReactNode } from 'react';
import { ToastProvider } from '@/components/ui/Toast/ToastProvider';
import { DataProvider } from '@/data/DataProvider';
import type { Theme } from '@/lib/theme/theme';
import { ThemeProvider } from '@/lib/theme/ThemeProvider';

/** App-wide client providers: theme, data access and toasts. */
export function AppProviders({ initialTheme, children }: { initialTheme: Theme; children: ReactNode }) {
  return (
    <ThemeProvider initialTheme={initialTheme}>
      <DataProvider>
        <ToastProvider>{children}</ToastProvider>
      </DataProvider>
    </ThemeProvider>
  );
}
