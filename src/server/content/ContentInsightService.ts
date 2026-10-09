import 'server-only';
import { READINESS_DIMENSION_NAMES, type ReadinessDimensionKey } from '@/domain/content/ContentReadinessAnalyzer';
import { contentInsightSchema, type ContentInsight, type ContentInsightRequest } from '@/domain/content/contentInsights';
import { parseAiJson } from '@/server/ai/parseAiJson';
import type { AiTextGenerator } from '@/server/ai/AiTextGenerator';
import type { ContentPiece } from './ContentPieceStore';

const MAX_DRAFT_CHARACTERS = 12_000;
const INSIGHT_TIMEOUT_MS = 90_000;

/** What a strong draft looks like in each area, so suggestions aim at the right target. */
const DIMENSION_GOALS: Record<ReadinessDimensionKey, string> = {
  searchFit:
    'how well the draft matches what searchers want for its keyword: intent match, keyword placement, coverage of the subtopics, variants and questions the top results cover',
  answerReady: 'how easily AI assistants and featured snippets can quote it: direct answers, question-phrased headings, FAQ, lists and tables',
  readability: 'how easy it is to read and scan: sentence and paragraph length, plain words, subheadings, transitions',
  originality: 'what it offers that other pages don’t: first-party experience, specific numbers, examples, expert quotes, a clear point of view',
  trust: 'why a reader (and Google’s E-E-A-T guidance) should trust it: expert review, credentials, cited sources, accuracy, no unfilled placeholders',
};

/** Reviews one area of a draft with the workspace's AI model and suggests concrete improvements. */
export class ContentInsightService {
  constructor(private readonly generator: AiTextGenerator) {}

  async review(piece: ContentPiece, request: ContentInsightRequest): Promise<ContentInsight> {
    const wantsKeywords = request.dimension === 'searchFit';
    const generation = await this.generator.generate({
      systemInstruction: [
        `You are a senior SEO content editor reviewing a draft for ${piece.client.name}, a ${piece.client.industry} business.`,
        'Be specific to this draft: quote or point at its actual sections.',
        'Never invent facts: in examples, any person, credential, date, price, phone number, address, statistic or URL the draft does not already contain must be a [bracketed placeholder], e.g. "Reviewed by [clinician name, credentials] on [date]".',
        'Reply with JSON only.',
      ].join('\n'),
      messages: [
        {
          role: 'user',
          text: [
            `Article: "${piece.title}". Target search: "${piece.targetKeyword}". Topic: ${piece.topic || 'n/a'}.`,
            `Review only its ${READINESS_DIMENSION_NAMES[request.dimension]}: ${DIMENSION_GOALS[request.dimension]}.`,
            request.gaps.length
              ? `Automatic checks found these gaps:\n- ${request.gaps.join('\n- ')}`
              : 'Automatic checks found no gaps; look for what would make it outstanding.',
            'Return {"summary": string, "suggestions": [{"title": string, "detail": string, "example"?: string}], "keywordIdeas": []}.',
            'summary: one sentence, under 35 words.',
            'suggestions: 3–5, most valuable first; title under 10 words, detail under 60 words; "example" is a ready-to-paste sentence, heading or line when that helps.',
            wantsKeywords
              ? 'keywordIdeas: 8–12 items {"phrase", "kind", "reason"} the draft should work in; kind is "secondary" (close variants), "question" (what people ask), "related" (adjacent subtopics) or "entity" (concepts and terms experts would mention). Prefer ones the draft does not use yet. Do not invent search volumes.'
              : 'keywordIdeas: [].',
            `The draft:\n"""\n${request.draftText.slice(0, MAX_DRAFT_CHARACTERS)}\n"""`,
          ].join('\n'),
        },
      ],
      responseFormat: 'json',
      temperature: 0.4,
      maxOutputTokens: 3_000,
      timeoutMs: INSIGHT_TIMEOUT_MS,
    });
    const insight = parseAiJson(generation.text, contentInsightSchema, 'content suggestions');
    return wantsKeywords ? insight : { ...insight, keywordIdeas: [] };
  }
}
