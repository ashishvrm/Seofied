import 'server-only';
import { z } from 'zod';
import type { Logger } from '@/server/logging';
import type { AiGenerationRequest } from './AiTextGenerator';
import { HttpTextGenerator, type ProviderReply } from './HttpTextGenerator';

const JSON_INSTRUCTION = '\n\nReply with a single JSON document and nothing else: no prose, no code fences.';

/** How a provider's Chat Completions dialect differs from the others. */
export type ChatCompletionsDialect = {
  providerName: string;
  baseUrl: string;
  /** Newer OpenAI models take `max_completion_tokens` and only their default temperature. */
  tokenLimitField: 'max_tokens' | 'max_completion_tokens';
  supportsTemperature: boolean;
  /** `response_format: { type: 'json_object' }`; otherwise JSON is asked for in the instructions. */
  supportsJsonMode: boolean;
};

export const CHAT_COMPLETIONS_DIALECTS = {
  openai: {
    providerName: 'OpenAI',
    baseUrl: 'https://api.openai.com/v1',
    tokenLimitField: 'max_completion_tokens',
    supportsTemperature: false,
    supportsJsonMode: true,
  },
  mistral: { providerName: 'Mistral', baseUrl: 'https://api.mistral.ai/v1', tokenLimitField: 'max_tokens', supportsTemperature: true, supportsJsonMode: true },
  perplexity: {
    providerName: 'Perplexity',
    baseUrl: 'https://api.perplexity.ai',
    tokenLimitField: 'max_tokens',
    supportsTemperature: true,
    supportsJsonMode: false,
  },
} as const satisfies Record<string, ChatCompletionsDialect>;

const replySchema = z.object({
  choices: z.array(z.object({ message: z.object({ content: z.string().nullable() }) })).min(1),
  usage: z.object({ prompt_tokens: z.number(), completion_tokens: z.number() }).partial().optional(),
});

/** Any provider speaking OpenAI's Chat Completions API (OpenAI, Mistral, Perplexity). */
export class OpenAiCompatibleTextGenerator extends HttpTextGenerator {
  readonly providerName: string;

  constructor(
    private readonly dialect: ChatCompletionsDialect,
    apiKey: string,
    model: string,
    log: Logger,
  ) {
    super(apiKey, model, log);
    this.providerName = dialect.providerName;
  }

  protected endpoint(): string {
    return `${this.dialect.baseUrl}/chat/completions`;
  }

  protected headers(): Record<string, string> {
    return { authorization: `Bearer ${this.apiKey}` };
  }

  protected body(request: AiGenerationRequest): unknown {
    const wantsJson = request.responseFormat === 'json';
    const system = wantsJson && !this.dialect.supportsJsonMode ? request.systemInstruction + JSON_INSTRUCTION : request.systemInstruction;
    return {
      model: this.model,
      messages: [{ role: 'system', content: system }, ...request.messages.map((message) => ({ role: message.role, content: message.text }))],
      ...(request.maxOutputTokens ? { [this.dialect.tokenLimitField]: request.maxOutputTokens } : {}),
      ...(this.dialect.supportsTemperature && request.temperature !== undefined ? { temperature: request.temperature } : {}),
      ...(wantsJson && this.dialect.supportsJsonMode ? { response_format: { type: 'json_object' } } : {}),
    };
  }

  protected readReply(json: unknown): ProviderReply {
    const reply = replySchema.parse(json);
    return {
      text: reply.choices[0].message.content ?? '',
      inputTokens: reply.usage?.prompt_tokens,
      outputTokens: reply.usage?.completion_tokens,
    };
  }
}
