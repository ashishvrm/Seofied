import 'server-only';
import type { ClientProfile } from '@/server/clients/loadClientProfile';
import { FUNNEL_STAGE_LABELS } from '@/domain/funnels/funnelMetrics';
import { exploreResultSchema, expandResultSchema, SEARCH_INTENTS, type ExpandResult, type ExploreResult } from '@/domain/topics/topicMap';
import { parseAiJson } from '@/server/ai/parseAiJson';
import type { AiTextGenerator } from '@/server/ai/AiTextGenerator';

const TIMEOUT_MS = 60_000;

/** One topic as JSON, spelled out so the model returns objects, not strings. */
const IDEA_TEMPLATE = JSON.stringify({
  label: 'short topic name',
  keyword: 'the exact phrase people type into Google',
  intent: SEARCH_INTENTS.join(' | '),
  stage: 'tofu | mofu | bofu',
  summary: 'one sentence: what the searcher wants and the content that serves them',
  questions: ['up to 4 real questions people ask'],
});

/** Maps a topic into branches people actually search for, one level at a time, with the workspace's AI. */
export class TopicResearchService {
  constructor(private readonly generator: AiTextGenerator) {}

  async explore(client: ClientProfile, seed: string): Promise<ExploreResult> {
    return this.ask(
      client,
      [
        `Start a topic map for "${seed}".`,
        `Return exactly this JSON shape: {"root": ${IDEA_TEMPLATE}, "children": [${IDEA_TEMPLATE}, …]}. root and every child are objects with all six fields.`,
        'root describes the seed itself. children: 5–8 distinct subtopics that together cover the subject (types, problems, comparisons, costs, local/near-me, how-to), most valuable for this business first.',
      ],
      (text) => parseAiJson(text, exploreResultSchema, 'a topic map'),
    );
  }

  async expand(client: ClientProfile, path: readonly string[], existing: readonly string[]): Promise<ExpandResult> {
    const node = path.at(-1) ?? '';
    return this.ask(
      client,
      [
        `Topic path: ${path.join(' › ')}. Expand "${node}" one level deeper.`,
        `Return exactly this JSON shape: {"children": [${IDEA_TEMPLATE}, …]}. Every child is an object with all six fields.`,
        'children: 4–7 more specific searches or subtopics under it — long-tail phrasings people really use ("best …", "cheapest …", "… near me", "how to …", "… vs …"), each different in intent or angle.',
        existing.length ? `Don't repeat these, already on the map: ${existing.join('; ')}.` : '',
      ],
      (text) => parseAiJson(text, expandResultSchema, 'topic ideas'),
    );
  }

  private async ask<TResult>(client: ClientProfile, lines: readonly string[], parse: (text: string) => TResult): Promise<TResult> {
    const stages = Object.entries(FUNNEL_STAGE_LABELS)
      .map(([key, stage]) => `${key} = ${stage.name.toLowerCase()}`)
      .join(', ');
    const generation = await this.generator.generate({
      systemInstruction: [
        `You are an SEO topic researcher for ${client.name}, a ${client.industry} business${client.markets.length ? ` serving ${client.markets.join(', ')}` : ''}.`,
        `Funnel stages: ${stages}. Keep labels short and specific. Never state search volumes, prices or statistics. Reply with JSON only.`,
      ].join('\n'),
      messages: [{ role: 'user', text: lines.filter(Boolean).join('\n') }],
      responseFormat: 'json',
      temperature: 0.5,
      maxOutputTokens: 3_000,
      timeoutMs: TIMEOUT_MS,
    });
    return parse(generation.text);
  }
}
