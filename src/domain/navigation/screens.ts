import type { Database } from '@/lib/supabase/database.types';

export type AppScreen = Database['public']['Enums']['app_screen'];

export type ClientScreen = Exclude<AppScreen, 'portfolio' | 'settings'>;

export type NavigationGroup = 'Understand' | 'Improve' | 'Local' | 'Plan & create' | 'Automate';

export type ScreenDefinition = {
  id: AppScreen;
  /** Page title (browser tab, Copilot context, top bar). */
  title: string;
  /** Label in the sidebar; defaults to the title. */
  navigationLabel: string;
  /** Longer description used in the command palette. */
  searchLabel: string;
  group?: NavigationGroup;
  /** Questions Copilot suggests on this screen. */
  copilotSuggestions: readonly string[];
};

/** Every screen in the app, in sidebar order. The single source for navigation and deep links. */
export const SCREENS: readonly ScreenDefinition[] = [
  {
    id: 'portfolio',
    title: 'All clients',
    navigationLabel: 'All clients',
    searchLabel: 'All clients',
    copilotSuggestions: ['Which clients need attention this week?', 'Draft a portfolio summary for leadership', 'Where are we losing to AI answers?'],
  },
  {
    id: 'overview',
    title: 'Home',
    navigationLabel: 'Home',
    searchLabel: 'Home',
    group: 'Understand',
    copilotSuggestions: ['Why did visibility change this quarter?', 'What should we fix first?', 'Summarize this week for the client'],
  },
  {
    id: 'dashboard',
    title: 'Dashboard',
    navigationLabel: 'Dashboard',
    searchLabel: 'Dashboard — all analytics',
    group: 'Understand',
    copilotSuggestions: ['What changed in the last 28 days?', 'Which source is growing fastest?'],
  },
  {
    id: 'pages',
    title: 'Pages',
    navigationLabel: 'Pages',
    searchLabel: 'Pages',
    group: 'Understand',
    copilotSuggestions: ['Which pages are losing traffic?', 'What should we refresh first?'],
  },
  {
    id: 'keywords',
    title: 'Opportunities',
    navigationLabel: 'Opportunities',
    searchLabel: 'Opportunities',
    group: 'Understand',
    copilotSuggestions: [
      'Find high-intent terms competitors rank for and we don’t',
      'Which keywords are cheapest to win?',
      'Group opportunities into content clusters',
    ],
  },
  {
    id: 'rankings',
    title: 'Rankings',
    navigationLabel: 'Rankings',
    searchLabel: 'Rankings',
    group: 'Understand',
    copilotSuggestions: ['Explain our biggest ranking drop', 'Which keywords are close to page one?', 'Which SERP features can we capture?'],
  },
  {
    id: 'ai',
    title: 'AI answers',
    navigationLabel: 'AI answers',
    searchLabel: 'AI answers',
    group: 'Understand',
    copilotSuggestions: [
      'Why do AI assistants prefer our competitors?',
      'Which pages should we update for AI Overviews?',
      'Where are we described negatively?',
    ],
  },
  {
    id: 'competitors',
    title: 'Competitors',
    navigationLabel: 'Competitors',
    searchLabel: 'Competitors',
    group: 'Understand',
    copilotSuggestions: ['What is our top competitor doing that we aren’t?', 'Who is growing fastest?'],
  },
  {
    id: 'mentions',
    title: 'Mentions',
    navigationLabel: 'Mentions',
    searchLabel: 'Mentions — brand monitoring',
    group: 'Understand',
    copilotSuggestions: ['Which mentions should we ask for a link?', 'What are people saying about us this week?'],
  },
  {
    id: 'audit',
    title: 'Site health',
    navigationLabel: 'Site health',
    searchLabel: 'Site health',
    group: 'Improve',
    copilotSuggestions: ['Which issues cost us the most traffic?', 'Write Jira tickets for all errors', 'Explain the hreflang issue simply'],
  },
  {
    id: 'links',
    title: 'Links',
    navigationLabel: 'Links',
    searchLabel: 'Links',
    group: 'Improve',
    copilotSuggestions: ['Which sites should we pitch first?', 'Are any links hurting us?'],
  },
  {
    id: 'ads',
    title: 'Ads',
    navigationLabel: 'Ads',
    searchLabel: 'Ads',
    group: 'Improve',
    copilotSuggestions: ['Where can we cut ad spend?', 'Who is bidding on our brand?'],
  },
  {
    id: 'local',
    title: 'Local',
    navigationLabel: 'Local rankings',
    searchLabel: 'Local rankings',
    group: 'Local',
    copilotSuggestions: ['Where are we weakest locally?', 'How do we fix inconsistent listings?'],
  },
  {
    id: 'citations',
    title: 'Citations',
    navigationLabel: 'Citations',
    searchLabel: 'Citations',
    group: 'Local',
    copilotSuggestions: ['Which listings hurt us most?', 'Draft a listings clean-up plan'],
  },
  {
    id: 'gbp',
    title: 'Business profiles',
    navigationLabel: 'Business profiles',
    searchLabel: 'Business profiles · reviews · posts',
    group: 'Local',
    copilotSuggestions: ['Summarize this week’s reviews', 'Which location needs attention?'],
  },
  {
    id: 'tasks',
    title: 'Tasks',
    navigationLabel: 'Tasks',
    searchLabel: 'Tasks',
    group: 'Plan & create',
    copilotSuggestions: ['What’s overdue?', 'Draft a status update for the team'],
  },
  {
    id: 'topics',
    title: 'Topic research',
    navigationLabel: 'Topic research',
    searchLabel: 'Topic research — AI topic mind map',
    group: 'Plan & create',
    copilotSuggestions: ['Which topics are we missing?', 'What should our next content cluster be?'],
  },
  {
    id: 'writer',
    title: 'AI writer',
    navigationLabel: 'AI writer',
    searchLabel: 'AI writer — research & draft',
    group: 'Plan & create',
    copilotSuggestions: ['Which topic should I write next?', 'Compare Claude and GPT for this draft'],
  },
  {
    id: 'content',
    title: 'Content',
    navigationLabel: 'Content',
    searchLabel: 'Content',
    group: 'Plan & create',
    copilotSuggestions: ['Which brief should we write first?', 'What makes our best page score so well?'],
  },
  {
    id: 'social',
    title: 'Social',
    navigationLabel: 'Social',
    searchLabel: 'Social — schedule posts',
    group: 'Plan & create',
    copilotSuggestions: ['Draft a LinkedIn post about our latest article', 'What should we post next week?'],
  },
  {
    id: 'reports',
    title: 'Reports',
    navigationLabel: 'Reports',
    searchLabel: 'Reports',
    group: 'Plan & create',
    copilotSuggestions: ['Make the narrative shorter', 'What should we promise for next month?'],
  },
  {
    id: 'alerts',
    title: 'Alerts',
    navigationLabel: 'Alerts',
    searchLabel: 'Alerts',
    group: 'Automate',
    copilotSuggestions: ['What happened overnight?', 'Which alerts can I ignore?'],
  },
  {
    id: 'agents',
    title: 'Agents',
    navigationLabel: 'Agents',
    searchLabel: 'Agents',
    group: 'Automate',
    copilotSuggestions: ['What did the agents do this week?', 'Is it safe to let outreach send on its own?'],
  },
  {
    id: 'analytics',
    title: 'Analytics',
    navigationLabel: 'Analytics',
    searchLabel: 'Analytics — GA4 & Search Console',
    copilotSuggestions: ['Why did sessions dip recently?', 'Which landing pages convert best?'],
  },
  {
    id: 'settings',
    title: 'Settings',
    navigationLabel: 'Settings',
    searchLabel: 'Settings — team, security, billing, API',
    copilotSuggestions: ['Who hasn’t signed in for 30 days?', 'Are we close to any plan limits?'],
  },
];

export const NAVIGATION_GROUPS: readonly NavigationGroup[] = ['Understand', 'Improve', 'Local', 'Plan & create', 'Automate'];

const SCREEN_BY_ID = new Map(SCREENS.map((screen) => [screen.id, screen]));

export function screenDefinition(id: AppScreen): ScreenDefinition {
  const screen = SCREEN_BY_ID.get(id);
  if (!screen) throw new Error(`Unknown screen "${id}"`);
  return screen;
}

export function isClientScreen(id: AppScreen): id is ClientScreen {
  return id !== 'portfolio' && id !== 'settings';
}

export function isAppScreen(value: string): value is AppScreen {
  return SCREEN_BY_ID.has(value as AppScreen);
}
