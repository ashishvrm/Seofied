import 'server-only';
import { z } from 'zod';
import type { WritingAssist } from '@/domain/content/writingAssist';
import { AUDIENCE_LABELS, WRITING_TONE_LABELS, type Audience, type SectionEditMode, type WritingTone } from '@/domain/writer/articlePlan';
import { parseAiJson } from '@/server/ai/parseAiJson';
import { AiHtmlFragment } from '@/server/ai/AiHtmlFragment';
import type { AiTextGenerator } from '@/server/ai/AiTextGenerator';
import { UpstreamError } from '@/server/http/ApiError';
import type { ContentPiece } from './ContentPieceStore';

const DRAFT_TIMEOUT_MS = 90_000;
const MAX_DRAFT_CONTEXT_CHARACTERS = 8_000;
const ALLOWED_TAGS = 'h1, h2, h3, p, ul, ol, li, strong, em, a, blockquote';

const REWORK_GOALS: Record<Exclude<SectionEditMode, 'write'>, string> = {
  rewrite: ' with fresh wording and structure',
  shorter: ' to be tighter, keeping every key point',
  longer: ' with more practical depth',
};

export type ContentBrief = { outline: string[]; questions: string[]; targetWordCount: number };

const briefSchema = z.object({
  outline: z.array(z.string().trim().min(3).max(140)).min(3).max(8),
  questions: z.array(z.string().trim().min(5).max(200)).min(2).max(6),
  targetWordCount: z.number().int().min(600).max(4000),
});

/** Writes briefs, first drafts and targeted additions for a content piece with the workspace's AI model. */
export class ContentWritingService {
  constructor(private readonly generator: AiTextGenerator) {}

  async buildBrief(piece: ContentPiece): Promise<ContentBrief> {
    const generation = await this.generator.generate({
      systemInstruction: this.writerInstruction(piece, 'Reply with JSON only.'),
      messages: [
        {
          role: 'user',
          text: [
            `Plan a brief for the article "${piece.title}" targeting the search "${piece.targetKeyword}".`,
            'Return {"outline": string[], "questions": string[], "targetWordCount": number}.',
            'outline: 4–6 section headings in reading order, plain language, no numbering.',
            'questions: 3–4 questions people ask AI assistants about this topic.',
            'targetWordCount: the length that would beat the current top results.',
          ].join('\n'),
        },
      ],
      responseFormat: 'json',
      temperature: 0.5,
    });
    return parseAiJson(generation.text, briefSchema, 'a brief');
  }

  async writeFirstDraft(piece: ContentPiece): Promise<AiHtmlFragment> {
    const outline = piece.briefOutline.length ? piece.briefOutline : ['What it is', 'How it works', 'Cost', 'Getting started'];
    return this.generateHtml(piece, {
      instruction: [
        `Write the first draft of "${piece.title}" targeting the search "${piece.targetKeyword}".`,
        `Start with <h1>${piece.title}</h1>, then an opening paragraph that answers the searcher's question within the first 60 words and uses the search phrase naturally.`,
        `Then one <h2> section per outline item: ${outline.map((heading) => `"${heading}"`).join(', ')}.`,
        piece.briefQuestions.length
          ? `End with <h2>Frequently asked questions</h2> answering each with an <h3> question and a 40–60 word <p> answer: ${piece.briefQuestions.join(' | ')}`
          : '',
        `Aim for about ${piece.targetWordCount} words.`,
      ].join('\n'),
      maxOutputTokens: 12_000,
    });
  }

  /** Writes or reworks one section of an article planned in the AI writer. */
  async writeSection(
    piece: ContentPiece,
    section: { heading: string; targetWords: number; isFirst: boolean; isFaq: boolean },
    voice: { tone: WritingTone; audience: Audience },
    edit: { mode: SectionEditMode; currentHtml: string },
  ): Promise<AiHtmlFragment> {
    const words =
      edit.mode === 'shorter' ? Math.round(section.targetWords * 0.6) : edit.mode === 'longer' ? Math.round(section.targetWords * 1.5) : section.targetWords;
    const shape = section.isFaq
      ? `Write <h2>${section.heading}</h2>, then for each question an <h3> and a 40–60 word <p> answer: ${piece.briefQuestions.join(' | ') || piece.targetKeyword}.`
      : section.isFirst
        ? `Write the opening: no heading, just <p> paragraphs that answer the searcher's question within the first 60 words and use "${piece.targetKeyword}" naturally.`
        : `Write <h2>${section.heading}</h2> followed by the section body (<p>, and <ul>/<ol> only where a list genuinely helps).`;
    const rework =
      edit.mode === 'write' || !edit.currentHtml
        ? ''
        : `Rework this existing version${REWORK_GOALS[edit.mode]}:\n"""\n${edit.currentHtml.slice(0, MAX_DRAFT_CONTEXT_CHARACTERS)}\n"""`;
    return this.generateHtml(piece, {
      instruction: [
        `This is one section of "${piece.title}" (search: "${piece.targetKeyword}"). Outline: ${piece.briefOutline.join(' → ')}.`,
        shape,
        `About ${words} words. Tone: ${WRITING_TONE_LABELS[voice.tone]}. Written for: ${AUDIENCE_LABELS[voice.audience]}.`,
        rework,
      ]
        .filter(Boolean)
        .join('\n'),
      maxOutputTokens: 4_000,
    });
  }

  async assist(piece: ContentPiece, assist: WritingAssist, draftText: string, knownPagePaths: string[]): Promise<AiHtmlFragment> {
    const draft = draftText.slice(0, MAX_DRAFT_CONTEXT_CHARACTERS);
    return this.generateHtml(piece, {
      instruction: `${this.assistInstruction(piece, assist, knownPagePaths)}\n\nThe draft so far:\n"""\n${draft}\n"""`,
      maxOutputTokens: 4_000,
    });
  }

  private assistInstruction(piece: ContentPiece, assist: WritingAssist, knownPagePaths: string[]): string {
    const site = piece.client.primaryDomain ? `https://${piece.client.primaryDomain}` : '';
    switch (assist) {
      case 'faq':
        return [
          'Write an FAQ block for this draft: <h2>Frequently asked questions</h2>, then for each question an <h3> and a 40–60 word <p> answer.',
          `Cover these questions: ${(piece.briefQuestions.length ? piece.briefQuestions : [`What should I know about ${piece.targetKeyword}?`]).join(' | ')}.`,
          'Skip any question the draft already answers under an FAQ heading. Return only the new block.',
        ].join('\n');
      case 'sources':
        return [
          'Write <h2>Sources</h2> followed by an <ol> of 3–5 trustworthy references for the claims in this draft (government agencies, medical or professional bodies, peer-reviewed journals).',
          'Each <li> is <a href="URL">Organization — page title</a>. Use only the organization’s stable topic pages you are confident exist; never invent deep links.',
        ].join('\n');
      case 'expand':
        return 'Write two new paragraphs (<p> only) that deepen the thinnest section of the draft with practical, specific detail. Return only those paragraphs.';
      case 'links':
        return [
          'Write <h2>Related reading</h2> and a <ul> of 3 links to other pages on the client’s own site, each <li> being <a href="URL">descriptive anchor text</a> plus a short reason to read it.',
          knownPagePaths.length
            ? `Link only to these existing pages: ${knownPagePaths.map((path) => (path.startsWith('/') ? site + path : `https://${path}`)).join(', ')}.`
            : `Link to top-level sections of ${site || 'the client’s site'} that clearly exist for a business like this.`,
        ].join('\n');
    }
  }

  private async generateHtml(piece: ContentPiece, { instruction, maxOutputTokens }: { instruction: string; maxOutputTokens: number }): Promise<AiHtmlFragment> {
    const generation = await this.generator.generate({
      systemInstruction: this.writerInstruction(
        piece,
        `Reply with an HTML fragment only, using just these tags: ${ALLOWED_TAGS}. No markdown, no code fences, no attributes except href.`,
      ),
      messages: [{ role: 'user', text: instruction }],
      temperature: 0.7,
      maxOutputTokens,
      timeoutMs: DRAFT_TIMEOUT_MS,
    });
    const fragment = AiHtmlFragment.from(generation.text);
    if (fragment.isEmpty) throw new UpstreamError('The AI returned an empty draft. Please try again.');
    return fragment;
  }

  private writerInstruction(piece: ContentPiece, outputRule: string): string {
    return [
      `You are a senior SEO and answer-engine content writer for ${piece.client.name}, a ${piece.client.industry} business${piece.client.primaryDomain ? ` (${piece.client.primaryDomain})` : ''}.`,
      'Write clear, warm, expert prose for ordinary readers: short sentences, concrete detail, no hype.',
      `Use the business name "${piece.client.name}" freely. Never state other facts about the client you were not given (prices, insurers, staff names, phone numbers); where one is needed, write a [bracketed placeholder] for the team to fill in.`,
      outputRule,
    ].join('\n');
  }
}
