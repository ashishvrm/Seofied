import type { ReactNode } from 'react';
import { serpFeatureDescription, type SerpFeature, type SerpFeatureEntry } from '@/domain/rankings/serpFeatures';
import { classNames } from '@/lib/ui/classNames';
import styles from './SerpFeatureIcons.module.scss';

/** 16×16 line glyphs, drawn in the current text color. */
const GLYPHS: Record<SerpFeature, ReactNode> = {
  ai_overview: <path d="M8 2.5l1.3 3.2 3.2 1.3-3.2 1.3L8 11.5 6.7 8.3 3.5 7l3.2-1.3zM12.5 10.5l.6 1.4 1.4.6-1.4.6-.6 1.4-.6-1.4-1.4-.6 1.4-.6z" />,
  featured_snippet: (
    <>
      <rect x="2.5" y="3" width="11" height="10" rx="1.5" />
      <path d="M5 6h6M5 8.5h6M5 11h3.5" />
    </>
  ),
  local_pack: (
    <>
      <path d="M8 14s4.5-4.1 4.5-7.5a4.5 4.5 0 10-9 0C3.5 9.9 8 14 8 14z" />
      <circle cx="8" cy="6.5" r="1.6" />
    </>
  ),
  people_also_ask: (
    <>
      <circle cx="8" cy="8" r="5.5" />
      <path d="M6.4 6.4a1.7 1.7 0 113 1.1c-.6.4-1.4.8-1.4 1.6M8 11v.2" />
    </>
  ),
  sitelinks: <path d="M6.5 9.5l3-3M7 4.8l1-1a2.5 2.5 0 013.5 3.5l-1 1M9 11.2l-1 1a2.5 2.5 0 01-3.5-3.5l1-1" />,
  reviews: <path d="M8 2.8l1.6 3.3 3.6.5-2.6 2.5.6 3.6L8 11l-3.2 1.7.6-3.6-2.6-2.5 3.6-.5z" />,
  video: (
    <>
      <rect x="2.5" y="3.5" width="11" height="9" rx="1.5" />
      <path d="M7 6.2v3.6L10 8z" />
    </>
  ),
  images: (
    <>
      <rect x="2.5" y="3.5" width="11" height="9" rx="1.5" />
      <path d="M3 11l3.2-3.2 2.3 2.3 1.5-1.5L13 11.5" />
      <circle cx="10.3" cy="6.3" r="0.9" />
    </>
  ),
  top_stories: (
    <>
      <rect x="2.5" y="3" width="11" height="10" rx="1.5" />
      <path d="M5 5.8h3v2.7H5zM9.8 6h1.7M9.8 8.3h1.7M5 10.8h6.5" />
    </>
  ),
  shopping: (
    <>
      <path d="M3.5 5.5h9l-.8 7h-7.4z" />
      <path d="M6 5.5V4.8a2 2 0 014 0v.7" />
    </>
  ),
};

/**
 * The results-page features a keyword shows. Highlighted icons are features the client already
 * appears in; the rest are open to win.
 */
export function SerpFeatureIcons({ features }: { features: readonly SerpFeatureEntry[] }) {
  if (!features.length) return <span className={styles.none}>—</span>;
  return (
    <ul className={styles.icons} aria-label="Search result features">
      {features.map((entry) => {
        const description = serpFeatureDescription(entry);
        return (
          <li key={entry.feature} className={classNames(styles.icon, entry.owned && styles.owned)} title={description}>
            <svg viewBox="0 0 16 16" aria-hidden="true">
              {GLYPHS[entry.feature]}
            </svg>
            <span className={styles.label}>{description}</span>
          </li>
        );
      })}
    </ul>
  );
}
