import 'server-only';
import {
  articleOutlineSchema,
  articleResearchSchema,
  AUDIENCE_LABELS,
  WRITING_TONE_LABELS,
  type ArticleAngle,
  type ArticleResearch,
  type Audience,
  type OutlineSection,
  type WritingTone,
} from '@/domain/writer/articlePlan';
import { parseAiJson } from '@/server/ai/parseAiJson';
import type { AiTextGenerator } from '@/server/ai/AiTextGenerator';

export type WritingClient = { name: string; industry: string; primaryDomain: string };

const RESEARCH_TIMEOUT_MS = 60_000;

/** Researches a topic and plans an article's structure with the workspace's AI model. */
export class ArticleResearchService {
  constructor(private readonly generator: AiTextGenerator) {}

  async research(client: WritingClient, topic: string, keyword: string): Promise<ArticleResearch> {
    const generation = await this.generator.generate({
      systemInstruction: this.instruction(client),
      messages: [
        {
          role: 'user',
          text: [
            `Research an article on "${topic}" for people searching "${keyword}".`,
            'Return {"questions": string[], "gaps": string[], "terms": string[], "sources": string[], "angles": [{"title","summary","tag"}], "targetWordCount": number}.',
            'questions: 4–6 questions people ask search engines and AI assistants about it.',
            'gaps: 3–4 things typical articles on this miss that this business could cover well.',
            'terms: 6–10 short terms and entities (1–4 words each) a thorough article should cover.',
            'sources: 3–5 kinds of authoritative source to cite (named organizations or bodies, never invented URLs).',
            'angles: 3 distinct ways to frame the article, each with a short tag explaining why it could win.',
            'targetWordCount: a length that would fully answer the searcher.',
          ].join('\n'),
        },
      ],
      responseFormat: 'json',
      temperature: 0.6,
      maxOutputTokens: 2_500,
      timeoutMs: RESEARCH_TIMEOUT_MS,
    });
    return parseAiJson(generation.text, articleResearchSchema, 'research');
  }

  async outline(
    client: WritingClient,
    plan: { topic: string; keyword: string; angle: ArticleAngle; tone: WritingTone; audience: Audience; questions: readonly string[]; targetWordCount: number },
  ): Promise<OutlineSection[]> {
    const generation = await this.generator.generate({
      systemInstruction: this.instruction(client),
      messages: [
        {
          role: 'user',
          text: [
            `Outline an article on "${plan.topic}" for people searching "${plan.keyword}".`,
            `Angle: ${plan.angle.title} — ${plan.angle.summary}`,
            `Tone: ${WRITING_TONE_LABELS[plan.tone]}. Written for: ${AUDIENCE_LABELS[plan.audience]}.`,
            `About ${plan.targetWordCount} words in total.`,
            'Return {"sections": [{"heading": string, "targetWords": number}]}: 5–7 sections in reading order, plain-language headings without numbering.',
            'The first section opens the article and answers the searcher’s question directly; the last is "Frequently asked questions" covering:',
            plan.questions.map((question) => `- ${question}`).join('\n'),
          ].join('\n'),
        },
      ],
      responseFormat: 'json',
      temperature: 0.5,
      maxOutputTokens: 1_500,
      timeoutMs: RESEARCH_TIMEOUT_MS,
    });
    return parseAiJson(generation.text, articleOutlineSchema, 'an outline').sections;
  }

  private instruction(client: WritingClient): string {
    return [
      `You are a senior SEO and answer-engine content strategist for ${client.name}, a ${client.industry} business${client.primaryDomain ? ` (${client.primaryDomain})` : ''}.`,
      'Base everything on widely accepted knowledge. Never invent statistics, studies, prices or facts about the client.',
      'Reply with JSON only.',
    ].join('\n');
  }
}
