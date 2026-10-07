import { z } from 'zod';

export const WRITING_TONES = ['warm', 'expert', 'plain'] as const;
export type WritingTone = (typeof WRITING_TONES)[number];
export const WRITING_TONE_LABELS: Record<WritingTone, string> = { warm: 'Warm & reassuring', expert: 'Expert', plain: 'Plain & direct' };

export const AUDIENCES = ['general', 'patients', 'professionals'] as const;
export type Audience = (typeof AUDIENCES)[number];
export const AUDIENCE_LABELS: Record<Audience, string> = { general: 'General readers', patients: 'Patients & families', professionals: 'Professionals' };

const angleSchema = z.object({
  title: z.string().trim().min(5).max(140),
  summary: z.string().trim().min(10).max(300),
  /** Why this angle could win ("Fills a gap", "Matches search intent"). */
  tag: z.string().trim().min(2).max(40),
});

export type ArticleAngle = z.infer<typeof angleSchema>;

/** What the AI found out about a topic before outlining. Everything is advisory and must be checked. */
export const articleResearchSchema = z.object({
  questions: z.array(z.string().trim().min(5).max(200)).min(3).max(8),
  gaps: z.array(z.string().trim().min(5).max(200)).min(2).max(5),
  terms: z.array(z.string().trim().min(2).max(60)).min(4).max(14),
  /** Kinds of source worth citing (organizations, not invented links). */
  sources: z.array(z.string().trim().min(3).max(120)).min(2).max(6),
  angles: z.array(angleSchema).min(2).max(4),
  targetWordCount: z.number().int().min(600).max(4000),
});

export type ArticleResearch = z.infer<typeof articleResearchSchema>;

const outlineSectionSchema = z.object({ heading: z.string().trim().min(3).max(140), targetWords: z.number().int().min(60).max(900) });

export type OutlineSection = z.infer<typeof outlineSectionSchema>;

export const articleOutlineSchema = z.object({ sections: z.array(outlineSectionSchema).min(3).max(10) });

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
