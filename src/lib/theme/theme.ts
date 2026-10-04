export type Theme = 'light' | 'dark';

export const THEME_COOKIE = 'seofied-theme';
const ONE_YEAR_IN_SECONDS = 60 * 60 * 24 * 365;

export function parseTheme(value: string | undefined | null): Theme {
  return value === 'dark' ? 'dark' : 'light';
}

/** Applies the theme to the page and remembers it in a cookie the server reads on the next load. */
export function applyTheme(theme: Theme): void {
  document.documentElement.dataset.theme = theme;
  document.cookie = `${THEME_COOKIE}=${theme}; path=/; max-age=${ONE_YEAR_IN_SECONDS}; samesite=lax`;
}
