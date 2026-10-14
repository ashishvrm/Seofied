import { z } from 'zod';
import type { AppScreen } from '../navigation/screens';
import { REPORT_WIDGET_GROUPS, type ReportWidgetKey } from '../reports/reportWidgets';
import { clientSetting } from '../settings/SettingDefinition';

export const DASHBOARD_WIDGET_TYPES = [
  'kpis',
  'traffic',
  'search',
  'local',
  'campaigns',
  'events',
  'funnel',
  'searchIntent',
  'visibility',
  'rankings',
  'siteHealth',
  'aiAnswers',
  'businessProfile',
  'reviews',
  'citations',
  'localGrid',
  'links',
  'content',
  'ads',
  'tasks',
] as const;
export type DashboardWidgetType = (typeof DASHBOARD_WIDGET_TYPES)[number];

export const DASHBOARD_WIDGET_SIZES = ['half', 'full'] as const;
export type DashboardWidgetSize = (typeof DASHBOARD_WIDGET_SIZES)[number];

export type DashboardWidgetGroup = (typeof REPORT_WIDGET_GROUPS)[number];

export type DashboardWidgetDefinition = {
  type: DashboardWidgetType;
  label: string;
  description: string;
  group: DashboardWidgetGroup;
  /** The sizes it can take; wide sections (several cards in a row) only fit full width. */
  sizes: readonly DashboardWidgetSize[];
  defaultSize: DashboardWidgetSize;
  /** Report widgets reuse the report's data and drawing. */
  reportWidget?: ReportWidgetKey;
  /** Where "Open →" leads. */
  screen?: AppScreen;
  /** What to do when it has no data yet. */
  emptyHint: string;
  /** A widget shows one saved funnel, so a dashboard can hold several. */
  needsFunnel?: boolean;
};

const BOTH: readonly DashboardWidgetSize[] = DASHBOARD_WIDGET_SIZES;
const FULL_ONLY: readonly DashboardWidgetSize[] = ['full'];

/** Every widget a dashboard can hold, in the order the picker lists them. */
export const DASHBOARD_WIDGETS: readonly DashboardWidgetDefinition[] = [
  {
    type: 'kpis',
    label: 'Headline numbers',
    description: 'Sessions, conversions, clicks, profile views, rating and AI share in one row.',
    group: 'Overview',
    sizes: FULL_ONLY,
    defaultSize: 'full',
    emptyHint: 'Connect Google Analytics, Search Console or a Business Profile to fill these in.',
  },
  {
    type: 'traffic',
    label: 'Website traffic',
    description: 'GA4 sessions over the range with the comparison line, and sessions by channel.',
    group: 'Overview',
    sizes: FULL_ONLY,
    defaultSize: 'full',
    screen: 'analytics',
    emptyHint: 'Link a Google Analytics 4 property in Settings → Integrations.',
  },
  {
    type: 'search',
    label: 'Search clicks & queries',
    description: 'Search Console clicks and the queries bringing people in.',
    group: 'Search',
    sizes: FULL_ONLY,
    defaultSize: 'full',
    screen: 'analytics',
    emptyHint: 'Link a Search Console property in Settings → Integrations.',
  },
  {
    type: 'visibility',
    label: 'Visibility vs competitors',
    description: 'Share of visibility for tracked keywords, against the top competitors.',
    group: 'Search',
    sizes: BOTH,
    defaultSize: 'half',
    reportWidget: 'visibility',
    screen: 'competitors',
    emptyHint: 'Visibility appears once keywords are tracked.',
  },
  {
    type: 'rankings',
    label: 'Keyword gains & losses',
    description: 'Keywords that moved up or down, new page-one rankings and position bands.',
    group: 'Search',
    sizes: BOTH,
    defaultSize: 'half',
    reportWidget: 'rankings',
    screen: 'rankings',
    emptyHint: 'Rank movement appears once keywords are tracked (needs a rank data provider for live positions).',
  },
  {
    type: 'siteHealth',
    label: 'Site health',
    description: 'The latest audit’s health score and how it has moved.',
    group: 'Search',
    sizes: BOTH,
    defaultSize: 'half',
    reportWidget: 'siteHealth',
    screen: 'audit',
    emptyHint: 'Run a site audit from Site health to see the score here.',
  },
  {
    type: 'aiAnswers',
    label: 'AI answer share of voice',
    description: 'How often AI answers mention the client, against competitors.',
    group: 'AI & local',
    sizes: BOTH,
    defaultSize: 'half',
    reportWidget: 'aiAnswers',
    screen: 'ai',
    emptyHint: 'Track prompts on the AI visibility screen to fill this in.',
  },
  {
    type: 'local',
    label: 'Business Profile, reviews & citations',
    description: 'Profile views and actions, the rating and citation consistency.',
    group: 'AI & local',
    sizes: FULL_ONLY,
    defaultSize: 'full',
    screen: 'gbp',
    emptyHint: 'Add a Business Profile listing or directory citations to see local results.',
  },
  {
    type: 'businessProfile',
    label: 'Business Profile actions',
    description: 'Calls, direction requests, website clicks and views.',
    group: 'AI & local',
    sizes: BOTH,
    defaultSize: 'half',
    reportWidget: 'businessProfile',
    screen: 'gbp',
    emptyHint: 'Business Profile numbers arrive with the Business Profile sync.',
  },
  {
    type: 'reviews',
    label: 'Reviews & rating',
    description: 'Average rating, review count and the star breakdown.',
    group: 'AI & local',
    sizes: BOTH,
    defaultSize: 'half',
    reportWidget: 'reviews',
    screen: 'gbp',
    emptyHint: 'Add a Business Profile listing to see reviews.',
  },
  {
    type: 'citations',
    label: 'Citation consistency',
    description: 'How many directories show the right name, address and phone.',
    group: 'AI & local',
    sizes: BOTH,
    defaultSize: 'half',
    reportWidget: 'citations',
    screen: 'citations',
    emptyHint: 'Add directory listings on the Citations screen.',
  },
  {
    type: 'localGrid',
    label: 'Local rank coverage',
    description: 'Share of the map grid where the client is in the top 3, per keyword.',
    group: 'AI & local',
    sizes: BOTH,
    defaultSize: 'half',
    reportWidget: 'localGrid',
    screen: 'local',
    emptyHint: 'Grid scans appear on Local rankings (needs a rank data provider for live scans).',
  },
  {
    type: 'funnel',
    label: 'Funnel',
    description: 'One of this client’s saved funnels, stage by stage, with drop-off.',
    group: 'Growth',
    sizes: BOTH,
    defaultSize: 'full',
    screen: 'reports',
    emptyHint: 'Build funnels on Reports → Funnels.',
    needsFunnel: true,
  },
  {
    type: 'searchIntent',
    label: 'Search intent funnel',
    description: 'Search clicks sorted into TOFU, MOFU and BOFU, with the content each stage lacks.',
    group: 'Growth',
    sizes: FULL_ONLY,
    defaultSize: 'full',
    screen: 'reports',
    emptyHint: 'Analyse search intent on Reports → Funnels (needs Search Console).',
  },
  {
    type: 'links',
    label: 'New & lost links',
    description: 'Backlinks won and lost each month.',
    group: 'Growth',
    sizes: BOTH,
    defaultSize: 'half',
    reportWidget: 'links',
    screen: 'links',
    emptyHint: 'Link data appears on the Links screen once it is collected.',
  },
  {
    type: 'content',
    label: 'Content in progress',
    description: 'Drafts being written or reviewed, with their readiness score.',
    group: 'Growth',
    sizes: BOTH,
    defaultSize: 'half',
    reportWidget: 'content',
    screen: 'content',
    emptyHint: 'Start a piece in the AI writer to see it here.',
  },
  {
    type: 'ads',
    label: 'Paid vs free clicks',
    description: 'Monthly clicks from organic search against paid ads.',
    group: 'Growth',
    sizes: BOTH,
    defaultSize: 'half',
    reportWidget: 'ads',
    screen: 'ads',
    emptyHint: 'Paid numbers appear once ads data is available.',
  },
  {
    type: 'campaigns',
    label: 'Active campaigns',
    description: 'Citation, review request and outreach campaigns under way.',
    group: 'Work',
    sizes: FULL_ONLY,
    defaultSize: 'full',
    emptyHint: 'Start a citation, review or outreach campaign to see it here.',
  },
  {
    type: 'tasks',
    label: 'Work completed',
    description: 'Tasks finished in the range.',
    group: 'Work',
    sizes: BOTH,
    defaultSize: 'half',
    reportWidget: 'tasks',
    screen: 'tasks',
    emptyHint: 'Completed tasks appear here.',
  },
  {
    type: 'events',
    label: 'Events',
    description: 'Algorithm updates, launches and other moments on the timeline.',
    group: 'Work',
    sizes: FULL_ONLY,
    defaultSize: 'full',
    emptyHint: 'Nothing on the timeline yet.',
  },
];

const DEFINITIONS = new Map(DASHBOARD_WIDGETS.map((definition) => [definition.type, definition]));

export function dashboardWidgetDefinition(type: DashboardWidgetType): DashboardWidgetDefinition {
  const definition = DEFINITIONS.get(type);
  if (!definition) throw new Error(`Unknown dashboard widget: ${type}`);
  return definition;
}

export const MAX_DASHBOARD_WIDGETS = 30;

export const dashboardWidgetSchema = z.object({
  id: z.string().min(1).max(64),
  type: z.enum(DASHBOARD_WIDGET_TYPES),
  size: z.enum(DASHBOARD_WIDGET_SIZES),
  funnelId: z.uuid().optional(),
});
export type DashboardWidget = z.infer<typeof dashboardWidgetSchema>;

const dashboardLayoutSchema = z.object({ widgets: z.array(dashboardWidgetSchema).max(MAX_DASHBOARD_WIDGETS) });
export type DashboardLayoutValue = z.infer<typeof dashboardLayoutSchema>;

/** What a client's dashboard starts with: the sections it has always had. */
export const DEFAULT_DASHBOARD_LAYOUT: DashboardLayoutValue = {
  widgets: (['kpis', 'traffic', 'search', 'local', 'campaigns', 'events'] as const).map((type) => ({ id: `default-${type}`, type, size: 'full' })),
};

/** One layout per client, shared by everyone on it; editors change it. */
export const dashboardLayoutSetting = clientSetting('dashboard.layout', dashboardLayoutSchema, DEFAULT_DASHBOARD_LAYOUT);

/** Changes to a dashboard layout; every change returns a new layout. */
export class DashboardLayout {
  constructor(
    readonly widgets: readonly DashboardWidget[],
    private readonly newId: () => string = () => crypto.randomUUID(),
  ) {}

  get isFull(): boolean {
    return this.widgets.length >= MAX_DASHBOARD_WIDGETS;
  }

  /** Single-instance widgets already on the dashboard (the picker marks them as added). */
  includes(type: DashboardWidgetType, funnelId?: string): boolean {
    return this.widgets.some((widget) => widget.type === type && widget.funnelId === funnelId);
  }

  add(type: DashboardWidgetType, funnelId?: string): DashboardLayout {
    if (this.isFull || this.includes(type, funnelId)) return this;
    const definition = dashboardWidgetDefinition(type);
    return this.with([...this.widgets, { id: this.newId(), type, size: definition.defaultSize, ...(funnelId ? { funnelId } : {}) }]);
  }

  remove(id: string): DashboardLayout {
    return this.with(this.widgets.filter((widget) => widget.id !== id));
  }

  /** Moves a widget earlier (-1) or later (+1). */
  move(id: string, offset: -1 | 1): DashboardLayout {
    const index = this.widgets.findIndex((widget) => widget.id === id);
    const target = index + offset;
    if (index < 0 || target < 0 || target >= this.widgets.length) return this;
    const widgets = [...this.widgets];
    [widgets[index], widgets[target]] = [widgets[target], widgets[index]];
    return this.with(widgets);
  }

  resize(id: string, size: DashboardWidgetSize): DashboardLayout {
    return this.with(
      this.widgets.map((widget) => (widget.id === id && dashboardWidgetDefinition(widget.type).sizes.includes(size) ? { ...widget, size } : widget)),
    );
  }

  toValue(): DashboardLayoutValue {
    return { widgets: [...this.widgets] };
  }

  private with(widgets: DashboardWidget[]): DashboardLayout {
    return new DashboardLayout(widgets, this.newId);
  }
}
