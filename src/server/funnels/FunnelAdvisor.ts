import 'server-only';
import type { ClientProfile } from '@/server/clients/loadClientProfile';
import {
  funnelSuggestionsSchema,
  searchIntentClassificationSchema,
  type FunnelSuggestion,
  type FunnelSuggestionRequest,
  type SearchIntentRequest,
} from '@/domain/funnels/funnelAdvice';
import type { SearchIntentAnalysis } from '@/domain/funnels/funnel';
import { FUNNEL_STAGE_LABELS, findFunnelMetric } from '@/domain/funnels/funnelMetrics';
import { parseAiJson } from '@/server/ai/parseAiJson';
import type { AiTextGenerator } from '@/server/ai/AiTextGenerator';

const TIMEOUT_MS = 90_000;

/** Uses the workspace's AI to design funnels from a client's real metrics and to read search intent. */
export class FunnelAdvisor {
  constructor(private readonly generator: AiTextGenerator) {}

  async suggest(client: ClientProfile, request: FunnelSuggestionRequest): Promise<FunnelSuggestion[]> {
    const available = new Set(request.metrics.map((metric) => metric.key));
    const metricLines = request.metrics.map((metric) => {
      const definition = findFunnelMetric(metric.key);
      const change = metric.previous ? ` (previous period ${metric.previous})` : '';
      return `- ${metric.key}: ${definition?.label} — ${definition?.description} ${request.periodLabel}: ${metric.current}${change}`;
    });
    const generation = await this.generator.generate({
      systemInstruction: [
        `You are a senior marketing analyst designing reporting funnels for ${client.name}, a ${client.industry} business.`,
        'Use only the metric keys given. Never invent numbers. Reply with JSON only.',
      ].join('\n'),
      messages: [
        {
          role: 'user',
          text: [
            'Metrics this client has data for:',
            ...metricLines,
            request.goal ? `The team wants to understand: ${request.goal}` : '',
            'Suggest 2–3 funnels that would be genuinely useful for this business (for example awareness → consideration → conversion, a local journey, or an organic website funnel).',
            'Each stage sums one or more metric keys; stages must get narrower (a later stage measures fewer people than the earlier one) and each metric is used at most once per funnel.',
            'Return {"suggestions":[{"name","description","rationale","stages":[{"name","description","metricKeys":[...]}]}]}; 2–5 stages per funnel; rationale says what decision the funnel supports and which step to watch.',
          ]
            .filter(Boolean)
            .join('\n'),
        },
      ],
      responseFormat: 'json',
      temperature: 0.4,
      maxOutputTokens: 3_000,
      timeoutMs: TIMEOUT_MS,
    });
    const parsed = parseAiJson(generation.text, funnelSuggestionsSchema, 'funnel suggestions');
    const currentValue = new Map<string, number>(request.metrics.map((metric) => [metric.key, metric.current]));
    // Keep only metrics the client has, then only stages that narrow (a wider stage measures a different group).
    return parsed.suggestions
      .map((suggestion) => ({
        ...suggestion,
        stages: narrowingStages(
          suggestion.stages
            .map((stage) => ({ ...stage, metricKeys: [...new Set(stage.metricKeys.filter((key) => available.has(key)))] }))
            .filter((stage) => stage.metricKeys.length),
          (keys) => keys.reduce((total, key) => total + (currentValue.get(key) ?? 0), 0),
        ),
      }))
      .filter((suggestion) => suggestion.stages.length >= 2);
  }

  async classifySearchIntent(client: ClientProfile, request: SearchIntentRequest): Promise<SearchIntentAnalysis> {
    const stageGuide = Object.entries(FUNNEL_STAGE_LABELS)
      .map(([key, stage]) => `${key} (${stage.short}, ${stage.name}): ${stage.description}`)
      .join('\n');
    const generation = await this.generator.generate({
      systemInstruction: [
        `You are an SEO strategist for ${client.name}, a ${client.industry} business. You classify search queries by where the searcher is in the buying journey.`,
        'Reply with JSON only.',
      ].join('\n'),
      messages: [
        {
          role: 'user',
          text: [
            'Stages:',
            stageGuide,
            'tofu = learning or problem-aware ("what is", "symptoms", "how to"); mofu = comparing options or solutions ("best", "vs", "reviews", "online", category terms); bofu = ready to act ("near me", "book", "price", "cost", brand + service, "login").',
            `Queries with clicks and impressions (${request.period}):`,
            ...request.queries.map((query) => `- ${query.query} | ${query.clicks} clicks | ${query.impressions} impressions`),
            'Return {"assignments":[{"query","stage","reason"}], "insight": string, "gaps":[{"stage","idea"}]}.',
            'assignments: every query exactly once, reason under 12 words. insight: 2 sentences on where traffic sits and what that means. gaps: 3–5 specific content or page ideas for the weakest stages, using the client’s topics.',
          ].join('\n'),
        },
      ],
      responseFormat: 'json',
      temperature: 0.2,
      maxOutputTokens: 6_000,
      timeoutMs: TIMEOUT_MS,
    });
    const parsed = parseAiJson(generation.text, searchIntentClassificationSchema, 'a search intent analysis');
    const stageByQuery = new Map(parsed.assignments.map((assignment) => [assignment.query.trim().toLowerCase(), assignment]));
    return {
      analyzedAt: new Date().toISOString(),
      period: request.period,
      queries: request.queries.flatMap((query) => {
        const assignment = stageByQuery.get(query.query.trim().toLowerCase());
        return assignment ? [{ ...query, stage: assignment.stage, reason: assignment.reason }] : [];
      }),
      insight: parsed.insight,
      gaps: parsed.gaps,
    };
  }
}

/** Drops stages that are larger than the stage kept before them. */
function narrowingStages<TStage extends { metricKeys: readonly string[] }>(stages: readonly TStage[], totalOf: (keys: readonly string[]) => number): TStage[] {
  const kept: TStage[] = [];
  for (const stage of stages) {
    const previous = kept.at(-1);
    if (!previous || totalOf(stage.metricKeys) <= totalOf(previous.metricKeys)) kept.push(stage);
  }
  return kept;
}
