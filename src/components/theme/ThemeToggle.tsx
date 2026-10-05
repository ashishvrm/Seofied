'use client';

import { classNames } from '@/lib/ui/classNames';
import { useTheme } from '@/lib/theme/ThemeProvider';
import styles from './ThemeToggle.module.scss';

/** Switches light/dark. `link` is the plain text style on sign-in; `pill` sits in the top bar. */
export function ThemeToggle({ appearance = 'pill' }: { appearance?: 'link' | 'pill' }) {
  const { theme, toggleTheme } = useTheme();
  const nextThemeLabel = theme === 'dark' ? 'Light' : 'Dark';
  return (
    <button
      type="button"
      className={classNames(styles.toggle, styles[appearance])}
      onClick={toggleTheme}
      aria-label={`Switch to ${nextThemeLabel.toLowerCase()} mode`}
    >
      {nextThemeLabel}
    </button>
  );
}
