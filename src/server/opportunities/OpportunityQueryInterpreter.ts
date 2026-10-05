import 'server-only';
import { z } from 'zod';
import { opportunityQuerySchema, type OpportunityQuery } from '@/domain/opportunities/OpportunityQuery';
import type { AiTextGenerator } from '@/server/ai/AiTextGenerator';
import { parseAiJson } from '@/server/ai/parseAiJson';

const interpretationSchema = z.object({
  query: opportunityQuerySchema,
  /** Short chips describing how the request was understood ("ready to book", "a competitor is top 5"). */
  understoodAs: z.array(z.string().max(60)).max(6),
});

export type OpportunityInterpretation = z.infer<typeof interpretationSchema>;

/** Turns a plain-language request about keywords into structured filters. */
export class OpportunityQueryInterpreter {
  constructor(private readonly generator: AiTextGenerator) {}

  async interpret(request: string, topics: readonly string[]): Promise<OpportunityInterpretation> {
    const generation = await this.generator.generate({
      systemInstruction: [
        'You convert an SEO strategist’s request into keyword filters. Reply with JSON only:',
        '{"query": {"intents"?: ("book"|"compare"|"research")[], "competitorWithinTop"?: number, "notOnPageOne"?: boolean, "onPageTwo"?: boolean,',
        '"notRanking"?: boolean, "maxDifficulty"?: number (0–100), "minMonthlyVolume"?: number, "topics"?: string[]},',
        '"understoodAs": string[] (2–4 short lowercase phrases explaining the filters)}.',
        'Intents: "book" = ready to book or buy, "compare" = comparing options, "research" = learning.',
        '"Easy" means maxDifficulty 50. "Page two" means onPageTwo. "Competitors beat us" means competitorWithinTop 5 and notOnPageOne.',
        `Known topics: ${topics.join(', ')}. Only use filters the request implies.`,
      ].join('\n'),
      messages: [{ role: 'user', text: request }],
      responseFormat: 'json',
      temperature: 0.1,
    });
    return parseAiJson(generation.text, interpretationSchema, 'filters');
  }
}

export type { OpportunityQuery };
