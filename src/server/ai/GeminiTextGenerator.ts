import 'server-only';
import { GoogleGenAI } from '@google/genai';
import { UpstreamError } from '@/server/http/ApiError';
import type { Logger } from '@/server/logging';
import type { AiGeneration, AiGenerationRequest, AiTextGenerator } from './AiTextGenerator';

const REQUEST_TIMEOUT_MS = 45_000;

/** Google Gemini implementation of AiTextGenerator. */
export class GeminiTextGenerator implements AiTextGenerator {
  readonly providerName = 'Google Gemini';
  private readonly client: GoogleGenAI;

  constructor(
    apiKey: string,
    private readonly model: string,
    private readonly log: Logger,
  ) {
    this.client = new GoogleGenAI({ apiKey });
  }

  async generate(request: AiGenerationRequest): Promise<AiGeneration> {
    const startedAt = performance.now();
    try {
      const response = await this.client.models.generateContent({
        model: this.model,
        contents: request.messages.map((message) => ({
          role: message.role === 'assistant' ? 'model' : 'user',
          parts: [{ text: message.text }],
        })),
        config: {
          systemInstruction: request.systemInstruction,
          temperature: request.temperature,
          maxOutputTokens: request.maxOutputTokens,
          responseMimeType: request.responseFormat === 'json' ? 'application/json' : undefined,
          abortSignal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
        },
      });
      const text = (response.text ?? '').trim();
      const generation: AiGeneration = {
        text,
        model: this.model,
        inputTokens: response.usageMetadata?.promptTokenCount,
        outputTokens: response.usageMetadata?.candidatesTokenCount,
        durationMs: Math.round(performance.now() - startedAt),
      };
      this.log.info('Gemini generation completed', { model: this.model, inputTokens: generation.inputTokens, outputTokens: generation.outputTokens, durationMs: generation.durationMs });
      if (!text) throw new UpstreamError('The AI model returned an empty answer. Try rephrasing.');
      return generation;
    } catch (error) {
      if (error instanceof UpstreamError) throw error;
      throw new UpstreamError('The AI provider didn’t respond. Please try again in a moment.', error);
    }
  }
}
