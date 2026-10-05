import type { Database } from '@/lib/supabase/database.types';
import type { PaletteColor } from '@/lib/ui/paletteColor';

export type ContentStage = Database['public']['Enums']['content_stage'];

export type ContentItem = {
  id: string;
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

export type NewContentItem = Pick<ContentItem, 'title' | 'targetKeyword' | 'topic' | 'dueDate' | 'ownerName'>;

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

const TOPIC_PALETTE: readonly PaletteColor[] = ['chart-2', 'chart-4', 'chart-3', 'chart-6', 'chart-5', 'chart-1'];

/** A stable color per topic name, so a topic looks the same on the board, calendar and filters. */
export function topicColor(topic: string): PaletteColor {
  let hash = 0;
  for (const character of topic) hash = (hash * 31 + character.charCodeAt(0)) >>> 0;
  return TOPIC_PALETTE[hash % TOPIC_PALETTE.length];
}
