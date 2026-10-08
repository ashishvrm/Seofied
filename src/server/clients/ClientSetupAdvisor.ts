import 'server-only';
import { z } from 'zod';
import { normalizeDomain } from '@/domain/web/domainName';
import type { AiTextGenerator } from '@/server/ai/AiTextGenerator';
import { parseAiJson } from '@/server/ai/parseAiJson';

const COMPETITOR_COUNT = 5;
const TOPIC_COUNT = 6;

const adviceSchema = z.object({ competitors: z.array(z.string()), topics: z.array(z.string()) });

export type ClientSetupBrief = { name: string; primaryDomain: string; industry: string; markets: string[] };
export type ClientSetupAdvice = { competitors: string[]; topics: string[] };

/**
 * Onboarding help: likely search competitors and the topics a new client should be known for.
 * Suggestions only — the person reviews them before anything is saved.
 */
export class ClientSetupAdvisor {
  constructor(private readonly generator: AiTextGenerator) {}

  async advise(brief: ClientSetupBrief): Promise<ClientSetupAdvice> {
    const generation = await this.generator.generate({
      systemInstruction: [
        'You are an SEO strategist setting up a new client.',
        `Reply with JSON only: {"competitors": string[], "topics": string[]}. Competitors are bare domains (example.com) of real businesses that compete for the same searches; topics are 1–4 word themes the client should rank for.`,
        'Never include the client’s own domain. If you are unsure a competitor exists, leave it out.',
      ].join('\n'),
      messages: [
        {
          role: 'user',
          text: [
            `Client: ${brief.name} (${brief.primaryDomain}), ${brief.industry || 'industry not given'}, serving ${brief.markets.join(', ') || 'its home market'}.`,
            `Suggest up to ${COMPETITOR_COUNT} search competitors and ${TOPIC_COUNT} topics.`,
          ].join('\n'),
        },
      ],
      responseFormat: 'json',
      temperature: 0.4,
    });
    const advice = parseAiJson(generation.text, adviceSchema, 'setup suggestions');
    const ownDomain = normalizeDomain(brief.primaryDomain);
    const competitors = [...new Set(advice.competitors.map(normalizeDomain).filter((domain): domain is string => Boolean(domain) && domain !== ownDomain))];
    const topics = [...new Set(advice.topics.map((topic) => topic.trim()).filter((topic) => topic.length > 1 && topic.length <= 60))];
    return { competitors: competitors.slice(0, COMPETITOR_COUNT), topics: topics.slice(0, TOPIC_COUNT) };
  }
}
