import 'server-only';
import { z } from 'zod';
import type { Logger } from '@/server/logging';
import type { AiGenerationRequest } from './AiTextGenerator';
import { HttpTextGenerator, type ProviderReply } from './HttpTextGenerator';

const API_VERSION = '2023-06-01';
const DEFAULT_MAX_TOKENS = 4096;
const JSON_INSTRUCTION = '\n\nReply with a single JSON document and nothing else: no prose, no code fences.';

const replySchema = z.object({
  content: z.array(z.object({ type: z.string(), text: z.string().optional() })),
  usage: z.object({ input_tokens: z.number(), output_tokens: z.number() }).partial().optional(),
});

/** Anthropic Claude through the Messages API, with the workspace's own key. */
export class AnthropicTextGenerator extends HttpTextGenerator {
  readonly providerName = 'Anthropic Claude';

  constructor(apiKey: string, model: string, log: Logger) {
    super(apiKey, model, log);
  }

  protected endpoint(): string {
    return 'https://api.anthropic.com/v1/messages';
  }

  protected headers(): Record<string, string> {
    return { 'x-api-key': this.apiKey, 'anthropic-version': API_VERSION };
  }

  protected body(request: AiGenerationRequest): unknown {
    return {
      model: this.model,
      system: request.responseFormat === 'json' ? request.systemInstruction + JSON_INSTRUCTION : request.systemInstruction,
      messages: request.messages.map((message) => ({ role: message.role, content: message.text })),
      max_tokens: request.maxOutputTokens ?? DEFAULT_MAX_TOKENS,
      temperature: request.temperature,
    };
  }

  protected readReply(json: unknown): ProviderReply {
    const reply = replySchema.parse(json);
    return {
      text: reply.content.map((block) => (block.type === 'text' ? (block.text ?? '') : '')).join(''),
      inputTokens: reply.usage?.input_tokens,
      outputTokens: reply.usage?.output_tokens,
    };
  }
}
