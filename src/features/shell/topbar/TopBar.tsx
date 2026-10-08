'use client';

import type { ReactNode } from 'react';
import { SegmentedControl } from '@/components/ui';
import { ThemeToggle } from '@/components/theme/ThemeToggle';
import { classNames } from '@/lib/ui/classNames';
import { DATE_RANGES, useShell } from '../ShellProvider';
import { NotificationsMenu } from './NotificationsMenu';
import styles from './TopBar.module.scss';

/** The bar above every screen: search, date range, notifications, theme and Copilot. */
export function TopBar({ searchPlaceholder, extraActions }: { searchPlaceholder: string; extraActions?: ReactNode }) {
  const { dateRange, setDateRange, isCopilotOpen, setCopilotOpen, setPaletteOpen, setNavigationOpen } = useShell();
  return (
    <header className={styles.bar}>
      <button type="button" className={styles.menu} onClick={() => setNavigationOpen(true)} aria-label="Open navigation">
        <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true">
          <path d="M4 7h16M4 12h16M4 17h16" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
        </svg>
      </button>
      <button type="button" className={styles.search} onClick={() => setPaletteOpen(true)}>
        <span className={styles.searchText}>{searchPlaceholder}</span>
        <kbd className={styles.shortcut}>⌘K</kbd>
      </button>
      <div className={styles.spacer} />
      <SegmentedControl options={DATE_RANGES} value={dateRange} onChange={setDateRange} label="Date range" />
      {extraActions}
      <NotificationsMenu />
      <ThemeToggle />
      <button
        type="button"
        className={classNames(styles.copilot, isCopilotOpen && styles.copilotOpen)}
        onClick={() => setCopilotOpen(!isCopilotOpen)}
        aria-pressed={isCopilotOpen}
      >
        Copilot
      </button>
    </header>
  );
}
