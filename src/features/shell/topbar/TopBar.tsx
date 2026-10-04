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
  const { dateRange, setDateRange, isCopilotOpen, setCopilotOpen, setPaletteOpen } = useShell();
  return (
    <header className={styles.bar}>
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
