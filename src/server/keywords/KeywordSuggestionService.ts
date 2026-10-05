import 'server-only';
import { z } from 'zod';
import { parseKeywordList } from '@/domain/rankings/trackedKeyword';
import type { AiTextGenerator } from '@/server/ai/AiTextGenerator';
import { parseAiJson } from '@/server/ai/parseAiJson';
import { NotFoundError } from '@/server/http/ApiError';
import type { ServerSupabase } from '@/server/supabase/createServerSupabase';

const SUGGESTION_COUNT = 10;
const MAX_CONTEXT_KEYWORDS = 80;

const suggestionsSchema = z.object({ keywords: z.array(z.string()).min(1) });

/** Suggests new keywords worth tracking, based on the client's business and what it already tracks. */
export class KeywordSuggestionService {
  constructor(
    private readonly generator: AiTextGenerator,
    private readonly supabase: ServerSupabase,
  ) {}

  async suggest(clientId: string, focus: string | undefined): Promise<string[]> {
    const [client, tracked] = await Promise.all([
      this.supabase.from('clients').select('name, industry, primary_domain, markets').eq('id', clientId).maybeSingle(),
      this.supabase.from('tracked_keywords').select('keyword').eq('client_id', clientId).limit(MAX_CONTEXT_KEYWORDS),
    ]);
    if (!client.data) throw new NotFoundError('That client doesn’t exist or isn’t shared with you.');
    const trackedKeywords = (tracked.data ?? []).map((row) => row.keyword);

    const generation = await this.generator.generate({
      systemInstruction: [
        `You are an SEO strategist for ${client.data.name}, a ${client.data.industry} business (${client.data.primary_domain ?? 'no domain yet'}) serving ${client.data.markets.join(', ') || 'its home market'}.`,
        'Suggest search keywords real customers type that this business could win and should track.',
        'Reply with JSON only: {"keywords": string[]}. Lowercase, no quotes or numbering, 2–7 words each.',
      ].join('\n'),
      messages: [
        {
          role: 'user',
          text: [
            `Suggest ${SUGGESTION_COUNT} keywords to start tracking${focus ? ` about "${focus}"` : ''}.`,
            trackedKeywords.length ? `Do not repeat these, which are already tracked: ${trackedKeywords.join('; ')}.` : '',
            'Mix high-intent (ready to book or buy) and question-style searches.',
          ].join('\n'),
        },
      ],
      responseFormat: 'json',
      temperature: 0.8,
    });

    const suggestions = parseAiJson(generation.text, suggestionsSchema, 'suggestions');
    const alreadyTracked = new Set(trackedKeywords.map((keyword) => keyword.toLowerCase()));
    return parseKeywordList(suggestions.keywords.join('\n'))
      .filter((keyword) => !alreadyTracked.has(keyword))
      .slice(0, SUGGESTION_COUNT);
  }
}
