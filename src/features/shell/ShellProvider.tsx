'use client';

import { usePathname } from 'next/navigation';
import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';

export type DateRange = '7D' | '30D' | '90D' | '12M';

export const DATE_RANGES: readonly { value: DateRange; label: string }[] = [
  { value: '7D', label: '7D' },
  { value: '30D', label: '30D' },
  { value: '90D', label: '90D' },
  { value: '12M', label: '12M' },
];

const LAST_CLIENT_STORAGE_KEY = 'seofied:last-client';

type ShellContextValue = {
  isCopilotOpen: boolean;
  setCopilotOpen: (open: boolean) => void;
  isPaletteOpen: boolean;
  setPaletteOpen: (open: boolean) => void;
  /** The navigation drawer on small screens, where the sidebar is hidden. */
  isNavigationOpen: boolean;
  setNavigationOpen: (open: boolean) => void;
  dateRange: DateRange;
  setDateRange: (range: DateRange) => void;
  /** The client the person last worked on, used for client links from workspace pages. */
  lastClientId: string | null;
  rememberClient: (clientId: string) => void;
};

const ShellContext = createContext<ShellContextValue | null>(null);

function readStoredClientId(): string | null {
  try {
    return window.localStorage.getItem(LAST_CLIENT_STORAGE_KEY);
  } catch {
    return null;
  }
}

/** UI state shared across the app shell: panels, the date range and keyboard shortcuts. */
export function ShellProvider({ children }: { children: ReactNode }) {
  const [isCopilotOpen, setCopilotOpen] = useState(false);
  const [isPaletteOpen, setPaletteOpen] = useState(false);
  // The drawer remembers the page it was opened on, so going anywhere else closes it.
  const pathname = usePathname();
  const [navigationOpenedOn, setNavigationOpenedOn] = useState<string | null>(null);
  const isNavigationOpen = navigationOpenedOn === pathname;
  const setNavigationOpen = useCallback((open: boolean) => setNavigationOpenedOn(open ? window.location.pathname : null), []);
  const [dateRange, setDateRange] = useState<DateRange>('90D');
  // The shell only renders in the browser (after the session loads), so storage is available here.
  const [lastClientId, setLastClientId] = useState<string | null>(readStoredClientId);

  useEffect(() => {
    const handleShortcut = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault();
        setPaletteOpen((open) => !open);
      }
    };
    window.addEventListener('keydown', handleShortcut);
    return () => window.removeEventListener('keydown', handleShortcut);
  }, []);

  const rememberClient = useCallback((clientId: string) => {
    setLastClientId(clientId);
    try {
      window.localStorage.setItem(LAST_CLIENT_STORAGE_KEY, clientId);
    } catch {
      // Storage can be unavailable (private mode); remembering the client is a convenience only.
    }
  }, []);

  const value = useMemo(
    () => ({
      isCopilotOpen,
      setCopilotOpen,
      isPaletteOpen,
      setPaletteOpen,
      isNavigationOpen,
      setNavigationOpen,
      dateRange,
      setDateRange,
      lastClientId,
      rememberClient,
    }),
    [dateRange, isCopilotOpen, isNavigationOpen, isPaletteOpen, lastClientId, rememberClient, setNavigationOpen],
  );
  return <ShellContext.Provider value={value}>{children}</ShellContext.Provider>;
}

export function useShell(): ShellContextValue {
  const context = useContext(ShellContext);
  if (!context) throw new Error('useShell must be used inside <ShellProvider>.');
  return context;
}
