import type { Database } from '@/lib/supabase/database.types';
import { CATEGORY_COLORS, type PaletteColor } from '@/lib/ui/paletteColor';

export type ContentStage = Database['public']['Enums']['content_stage'];

export type ContentItem = {
  id: string;
  /** Readable, stable identifier used in links (?open=how-to-choose-a-therapist). */
  slug: string;
  title: string;
  targetKeyword: string;
  stage: ContentStage;
  ownerName: string;
  source: string;
  monthlySearches: number | null;
  topic: string;
  dueDate: string | null;
  bodyHtml: string | null;
  publishedAt: string | null;
  briefOutline: string[];
  briefQuestions: string[];
  targetWordCount: number;
  /** Last saved readiness score (0–99), or null before anything is written. */
  readinessScore: number | null;
};

export type NewContentItem = Pick<ContentItem, 'title' | 'targetKeyword' | 'topic' | 'dueDate' | 'ownerName'> & {
  /** Where the idea came from, shown on its card; defaults to "Added by your team". */
  source?: string;
};

export const CONTENT_STAGES: readonly { stage: ContentStage; label: string; color: PaletteColor }[] = [
  { stage: 'idea', label: 'Ideas', color: 'muted' },
  { stage: 'brief_ready', label: 'Brief ready', color: 'chart-2' },
  { stage: 'drafting', label: 'Drafting', color: 'chart-4' },
  { stage: 'in_review', label: 'In review', color: 'chart-5' },
  { stage: 'published', label: 'Published', color: 'success' },
];

export function stageLabel(stage: ContentStage): string {
  return CONTENT_STAGES.find((entry) => entry.stage === stage)?.label ?? stage;
}

/** The stage after this one, or null when the piece is published. */
export function nextStage(stage: ContentStage): ContentStage | null {
  const index = CONTENT_STAGES.findIndex((entry) => entry.stage === stage);
  return CONTENT_STAGES[index + 1]?.stage ?? null;
}

export function hasDraft(item: ContentItem): boolean {
  return Boolean(item.bodyHtml && item.bodyHtml.replace(/<[^>]+>/g, '').trim());
}

/** A stable color per topic name, so a topic looks the same on the board, calendar and filters. */
export function topicColor(topic: string): PaletteColor {
  let hash = 0;
  for (const character of topic) hash = (hash * 31 + character.charCodeAt(0)) >>> 0;
  return CATEGORY_COLORS[hash % CATEGORY_COLORS.length];
}
