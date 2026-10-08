import { z } from 'zod';

export const WRITING_TONES = ['warm', 'expert', 'plain'] as const;
export type WritingTone = (typeof WRITING_TONES)[number];
export const WRITING_TONE_LABELS: Record<WritingTone, string> = { warm: 'Warm & reassuring', expert: 'Expert', plain: 'Plain & direct' };

export const AUDIENCES = ['general', 'patients', 'professionals'] as const;
export type Audience = (typeof AUDIENCES)[number];
export const AUDIENCE_LABELS: Record<Audience, string> = { general: 'General readers', patients: 'Patients & families', professionals: 'Professionals' };

/** AI lists vary in length: keep the first `limit` items instead of rejecting the whole answer. */
const aiList = <TItem extends z.ZodType>(item: TItem, minimum: number, limit: number) =>
  z
    .array(item)
    .min(minimum)
    .transform((items) => items.slice(0, limit));

const aiText = (maximum: number) => z.string().trim().min(2).max(maximum);

const angleSchema = z.object({
  title: aiText(160),
  summary: aiText(500),
  /** Why this angle could win ("Fills a gap", "Matches search intent"). */
  tag: aiText(80),
});

export type ArticleAngle = z.infer<typeof angleSchema>;

/** What the AI found out about a topic before outlining. Everything is advisory and must be checked. */
export const articleResearchSchema = z.object({
  questions: aiList(aiText(300), 2, 8),
  gaps: aiList(aiText(400), 1, 5),
  terms: aiList(aiText(120), 3, 14),
  /** Kinds of source worth citing (organizations, not invented links). */
  sources: aiList(aiText(200), 1, 6),
  angles: aiList(angleSchema, 2, 4),
  targetWordCount: z
    .number()
    .int()
    .transform((words) => Math.min(4000, Math.max(600, words))),
});

export type ArticleResearch = z.infer<typeof articleResearchSchema>;

const outlineSectionSchema = z.object({
  heading: aiText(160),
  targetWords: z
    .number()
    .int()
    .transform((words) => Math.min(900, Math.max(60, words))),
});

export type OutlineSection = z.infer<typeof outlineSectionSchema>;

export const articleOutlineSchema = z.object({ sections: aiList(outlineSectionSchema, 3, 10) });

export const SECTION_EDIT_MODES = ['write', 'rewrite', 'shorter', 'longer'] as const;
export type SectionEditMode = (typeof SECTION_EDIT_MODES)[number];

export const MAX_OUTLINE_SECTIONS = 10;

export function outlineWordCount(sections: readonly OutlineSection[]): number {
  return sections.reduce((sum, section) => sum + section.targetWords, 0);
}

/** "[insurer name]" style placeholders the AI leaves where it lacked a fact; each must be filled in before publishing. */
export function findPlaceholders(html: string): string[] {
  const text = html.replace(/<[^>]+>/g, ' ');
  return [...new Set(text.match(/\[[^\]\n]{2,60}\]/g) ?? [])];
}

/** The article as one HTML document: title, then each written section in outline order. */
export function assembleArticle(title: string, sectionHtml: readonly (string | null)[]): string {
  const escapedTitle = title.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  return [`<h1>${escapedTitle}</h1>`, ...sectionHtml.filter((html): html is string => Boolean(html))].join('\n');
}

export const researchRequestSchema = z.object({
  topic: z.string().trim().min(3).max(160),
  keyword: z.string().trim().min(2).max(120),
});

export const outlineRequestSchema = researchRequestSchema.extend({
  angle: angleSchema,
  tone: z.enum(WRITING_TONES),
  audience: z.enum(AUDIENCES),
  questions: z.array(z.string().trim().min(3).max(200)).max(8),
  targetWordCount: z.number().int().min(600).max(4000),
});

export const sectionRequestSchema = z.object({
  sectionIndex: z
    .number()
    .int()
    .min(0)
    .max(MAX_OUTLINE_SECTIONS - 1),
  targetWords: z.number().int().min(60).max(900),
  mode: z.enum(SECTION_EDIT_MODES),
  currentHtml: z.string().max(20_000).default(''),
  tone: z.enum(WRITING_TONES),
  audience: z.enum(AUDIENCES),
});

/** The FAQ section is written as question-and-answer pairs rather than prose. */
export function isFaqHeading(heading: string): boolean {
  return /frequently asked|faq/i.test(heading);
}
