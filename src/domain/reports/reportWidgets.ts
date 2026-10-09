import type { Database } from '@/lib/supabase/database.types';

export type ReportWritingStyle = Database['public']['Enums']['report_writing_style'];

export const REPORT_WIDGET_GROUPS = ['Overview', 'Search', 'AI & local', 'Growth', 'Work'] as const;

export type ReportWidgetKey =
  | 'summary'
  | 'kpis'
  | 'visibility'
  | 'rankings'
  | 'aiAnswers'
  | 'businessProfile'
  | 'reviews'
  | 'citations'
  | 'localGrid'
  | 'links'
  | 'content'
  | 'siteHealth'
  | 'funnels'
  | 'ads'
  | 'tasks'
  | 'nextSteps';

export type ReportWidget = { key: ReportWidgetKey; label: string; group: (typeof REPORT_WIDGET_GROUPS)[number] };

/** Every widget a report can show, in the order they appear. */
export const REPORT_WIDGETS: readonly ReportWidget[] = [
  { key: 'summary', label: 'Summary', group: 'Overview' },
  { key: 'kpis', label: 'Headline numbers', group: 'Overview' },
  { key: 'visibility', label: 'Visibility vs competitors', group: 'Search' },
  { key: 'rankings', label: 'Keyword gains & losses', group: 'Search' },
  { key: 'siteHealth', label: 'Site health', group: 'Search' },
  { key: 'aiAnswers', label: 'AI answer share of voice', group: 'AI & local' },
  { key: 'businessProfile', label: 'Business Profile actions', group: 'AI & local' },
  { key: 'reviews', label: 'Reviews & rating', group: 'AI & local' },
  { key: 'citations', label: 'Citation consistency', group: 'AI & local' },
  { key: 'localGrid', label: 'Local rank coverage', group: 'AI & local' },
  { key: 'links', label: 'New & lost links', group: 'Growth' },
  { key: 'funnels', label: 'Funnels', group: 'Growth' },
  { key: 'content', label: 'Content in progress', group: 'Growth' },
  { key: 'ads', label: 'Paid vs free clicks', group: 'Growth' },
  { key: 'tasks', label: 'Work completed', group: 'Work' },
  { key: 'nextSteps', label: 'Plan for next period', group: 'Work' },
];

const WIDGET_KEYS = new Set<string>(REPORT_WIDGETS.map((widget) => widget.key));

/** What each writing style starts with; teams switch widgets on and off per report. */
export const DEFAULT_WIDGETS: Record<ReportWritingStyle, readonly ReportWidgetKey[]> = {
  concise: ['summary', 'kpis', 'visibility', 'nextSteps'],
  executive: ['summary', 'kpis', 'visibility', 'rankings', 'aiAnswers', 'reviews', 'tasks', 'nextSteps'],
  detailed: REPORT_WIDGETS.map((widget) => widget.key),
};

/** A report's widgets, ignoring any key that no longer exists; an empty list means the style's defaults. */
export function reportWidgets(sections: readonly string[], style: ReportWritingStyle): ReportWidgetKey[] {
  const known = sections.filter((key): key is ReportWidgetKey => WIDGET_KEYS.has(key));
  return known.length ? known : [...DEFAULT_WIDGETS[style]];
}
