import { z } from 'zod';
import { clientSetting } from '../settings/SettingDefinition';
import { starsLabel, type Review } from './reviews';

export const WIDGET_STYLES = ['carousel', 'grid', 'badge'] as const;
export const WIDGET_THEMES = ['light', 'dark'] as const;
export const WIDGET_MINIMUM_RATINGS = [4, 3, 1] as const;
export const WIDGET_SOURCES = ['all', 'google'] as const;

export type WidgetStyle = (typeof WIDGET_STYLES)[number];

export const WIDGET_STYLE_LABELS: Record<WidgetStyle, string> = { carousel: 'Row', grid: 'Grid', badge: 'Badge' };
export const WIDGET_THEME_LABELS: Record<(typeof WIDGET_THEMES)[number], string> = { light: 'Light', dark: 'Dark' };
export const WIDGET_MINIMUM_LABELS: Record<(typeof WIDGET_MINIMUM_RATINGS)[number], string> = { 4: '4★ and up', 3: '3★ and up', 1: 'All reviews' };
export const WIDGET_SOURCE_LABELS: Record<(typeof WIDGET_SOURCES)[number], string> = { all: 'All platforms', google: 'Google only' };

const widgetSettingsSchema = z.object({
  style: z.enum(WIDGET_STYLES),
  theme: z.enum(WIDGET_THEMES),
  minimumRating: z.literal(WIDGET_MINIMUM_RATINGS),
  sources: z.enum(WIDGET_SOURCES),
  showSummary: z.boolean(),
});

export type WidgetSettings = z.infer<typeof widgetSettingsSchema>;

/** How the client's website review widget looks and which reviews it shows. */
export const reviewWidgetSetting = clientSetting('gbp.reviewWidget', widgetSettingsSchema, {
  style: 'carousel',
  theme: 'light',
  minimumRating: 4,
  sources: 'all',
  showSummary: true,
});

const MAX_WIDGET_REVIEWS = 6;

export function widgetReviews(reviews: readonly Review[], settings: WidgetSettings): Review[] {
  return reviews
    .filter((review) => review.rating >= settings.minimumRating && (settings.sources === 'all' || review.platform === 'Google'))
    .slice(0, MAX_WIDGET_REVIEWS);
}

/** Customers are shown by first name and initial only. */
export function publicReviewerName(authorName: string): string {
  const [first, last] = authorName.trim().split(/\s+/);
  if (!first) return 'A customer';
  const initial = last?.replace(/\./g, '')[0];
  return initial ? `${first} ${initial}.` : first;
}

const escapeHtml = (text: string) => text.replace(/[&<>"']/g, (character) => `&#${character.charCodeAt(0)};`);

const THEME_COLORS = {
  light: { background: '#ffffff', text: '#273869', muted: '#6a7794', border: '#e3e8f0', star: '#d79a3b' },
  dark: { background: '#141b2e', text: '#eef2fb', muted: '#9aa6c2', border: '#2a3350', star: '#e8b25a' },
} as const;

/**
 * A self-contained HTML snippet of the chosen reviews for any website. It's a snapshot: copy it again
 * after new reviews arrive. Everything from customers is escaped.
 */
export function buildWidgetSnippet(input: {
  businessName: string;
  settings: WidgetSettings;
  reviews: readonly Review[];
  rating: number | null;
  reviewCount: number;
}): string {
  const colors = THEME_COLORS[input.settings.theme];
  const summary =
    input.settings.showSummary && input.rating !== null
      ? `<p style="margin:0 0 12px;font-weight:500">${escapeHtml(input.businessName)} · <span style="color:${colors.star}">★ ${input.rating.toFixed(1)}</span> · ${input.reviewCount.toLocaleString('en-US')} reviews</p>`
      : '';
  if (input.settings.style === 'badge') {
    return `<div style="display:inline-block;padding:12px 16px;border:1px solid ${colors.border};border-radius:14px;background:${colors.background};color:${colors.text};font-family:system-ui,sans-serif;font-size:14px">${summary || escapeHtml(input.businessName)}</div>`;
  }
  const columns = input.settings.style === 'grid' ? 'repeat(2,minmax(0,1fr))' : `repeat(${Math.max(1, input.reviews.length)},minmax(220px,1fr))`;
  const cards = input.reviews
    .map(
      (review) =>
        `<figure style="margin:0;padding:14px;border:1px solid ${colors.border};border-radius:12px"><div style="color:${colors.star}">${starsLabel(review.rating)}</div><blockquote style="margin:8px 0;font-size:14px;line-height:1.5">${escapeHtml(review.body)}</blockquote><figcaption style="color:${colors.muted};font-size:12px">${escapeHtml(publicReviewerName(review.authorName))} · ${escapeHtml(review.platform)}</figcaption></figure>`,
    )
    .join('');
  return `<section aria-label="Reviews of ${escapeHtml(input.businessName)}" style="padding:16px;border-radius:16px;background:${colors.background};color:${colors.text};font-family:system-ui,sans-serif">${summary}<div style="display:grid;gap:12px;grid-template-columns:${columns};overflow-x:auto">${cards}</div></section>`;
}
