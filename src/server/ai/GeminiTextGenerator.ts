import 'server-only';
import { ApiError as GeminiApiError, GoogleGenAI, type GenerateContentResponse } from '@google/genai';
import { UpstreamError } from '@/server/http/ApiError';
import type { Logger } from '@/server/logging';
import type { AiGeneration, AiGenerationRequest, AiTextGenerator } from './AiTextGenerator';

const DEFAULT_TIMEOUT_MS = 45_000;
/** Overload and rate-limit responses are usually momentary, so they're retried after these waits. */
const RETRY_DELAYS_MS = [1_000, 3_000];
const TRANSIENT_STATUSES = new Set([429, 500, 503]);

/**
 * Google Gemini implementation of AiTextGenerator. Transient failures (overload, rate limits)
 * are retried, then the next model in the list is tried, so a demand spike rarely reaches people.
 */
export class GeminiTextGenerator implements AiTextGenerator {
  readonly providerName = 'Google Gemini';
  private readonly client: GoogleGenAI;

  constructor(
    apiKey: string,
    /** Preferred model first, then fallbacks. */
    private readonly models: readonly string[],
    private readonly log: Logger,
  ) {
    this.client = new GoogleGenAI({ apiKey });
  }

  async generate(request: AiGenerationRequest): Promise<AiGeneration> {
    const startedAt = performance.now();
    const deadline = AbortSignal.timeout(request.timeoutMs ?? DEFAULT_TIMEOUT_MS);
    try {
      const { response, model } = await this.requestWithFallbacks(request, deadline);
      const text = (response.text ?? '').trim();
      const generation: AiGeneration = {
        text,
        model,
        inputTokens: response.usageMetadata?.promptTokenCount,
        outputTokens: response.usageMetadata?.candidatesTokenCount,
        durationMs: Math.round(performance.now() - startedAt),
      };
      this.log.info('Gemini generation completed', {
        model,
        inputTokens: generation.inputTokens,
        outputTokens: generation.outputTokens,
        durationMs: generation.durationMs,
      });
      if (!text) throw new UpstreamError('The AI model returned an empty answer. Try rephrasing.');
      return generation;
    } catch (error) {
      if (error instanceof UpstreamError) throw error;
      if (GeminiTextGenerator.isTransient(error)) throw new UpstreamError('The AI model is busy right now. Please try again in a minute.', error);
      throw new UpstreamError('The AI provider didn’t respond. Please try again in a moment.', error);
    }
  }

  private async requestWithFallbacks(request: AiGenerationRequest, deadline: AbortSignal): Promise<{ response: GenerateContentResponse; model: string }> {
    let lastError: unknown;
    for (const model of this.models) {
      try {
        return { response: await this.requestWithRetries(model, request, deadline), model };
      } catch (error) {
        if (!GeminiTextGenerator.isTransient(error) || deadline.aborted) throw error;
        lastError = error;
        this.log.warn('Gemini model unavailable; trying the next one', { model, status: (error as GeminiApiError).status });
      }
    }
    throw lastError;
  }

  private async requestWithRetries(model: string, request: AiGenerationRequest, deadline: AbortSignal): Promise<GenerateContentResponse> {
    for (let attempt = 0; ; attempt++) {
      try {
        return await this.request(model, request, deadline);
      } catch (error) {
        const delay = RETRY_DELAYS_MS[attempt];
        if (delay === undefined || !GeminiTextGenerator.isTransient(error) || deadline.aborted) throw error;
        this.log.warn('Gemini is overloaded; retrying', { model, attempt: attempt + 1, status: (error as GeminiApiError).status, delayMs: delay });
        await new Promise((resolve) => setTimeout(resolve, delay));
      }
    }
  }

  private request(model: string, request: AiGenerationRequest, deadline: AbortSignal): Promise<GenerateContentResponse> {
    return this.client.models.generateContent({
      model,
      contents: request.messages.map((message) => ({
        role: message.role === 'assistant' ? 'model' : 'user',
        parts: [{ text: message.text }],
      })),
      config: {
        systemInstruction: request.systemInstruction,
        temperature: request.temperature,
        maxOutputTokens: request.maxOutputTokens,
        responseMimeType: request.responseFormat === 'json' ? 'application/json' : undefined,
        abortSignal: deadline,
      },
    });
  }

  private static isTransient(error: unknown): boolean {
    return error instanceof GeminiApiError && TRANSIENT_STATUSES.has(error.status);
  }
}
