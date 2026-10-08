import 'server-only';
import { UpstreamError } from '@/server/http/ApiError';
import type { Logger } from '@/server/logging';
import type { AiGeneration, AiGenerationRequest, AiTextGenerator } from './AiTextGenerator';

const DEFAULT_TIMEOUT_MS = 45_000;
const RETRY_DELAYS_MS = [1_000, 3_000];
const TRANSIENT_STATUSES = new Set([429, 500, 502, 503, 529]);

/** A provider's reply, reduced to what every generator reports. */
export type ProviderReply = { text: string; inputTokens?: number; outputTokens?: number };

/** A non-2xx answer from a provider, kept with its status so retries and messages can use it. */
export class ProviderHttpError extends Error {
  constructor(
    readonly status: number,
    readonly detail: string,
  ) {
    super(`Provider answered ${status}`);
  }
}

/**
 * Shared plumbing for providers called over plain HTTPS with an API key: deadline, retries on
 * overload, logging and the messages people see. Subclasses only build the request body and read
 * the reply.
 */
export abstract class HttpTextGenerator implements AiTextGenerator {
  abstract readonly providerName: string;

  protected constructor(
    protected readonly apiKey: string,
    protected readonly model: string,
    protected readonly log: Logger,
  ) {}

  protected abstract endpoint(): string;
  protected abstract headers(): Record<string, string>;
  protected abstract body(request: AiGenerationRequest): unknown;
  protected abstract readReply(json: unknown): ProviderReply;

  async generate(request: AiGenerationRequest): Promise<AiGeneration> {
    const startedAt = performance.now();
    const deadline = AbortSignal.timeout(request.timeoutMs ?? DEFAULT_TIMEOUT_MS);
    try {
      const reply = await this.requestWithRetries(request, deadline);
      const generation: AiGeneration = {
        text: reply.text.trim(),
        model: this.model,
        inputTokens: reply.inputTokens,
        outputTokens: reply.outputTokens,
        durationMs: Math.round(performance.now() - startedAt),
      };
      this.log.info('Generation completed', {
        provider: this.providerName,
        model: this.model,
        inputTokens: generation.inputTokens,
        outputTokens: generation.outputTokens,
        durationMs: generation.durationMs,
      });
      if (!generation.text) throw new UpstreamError('The AI model returned an empty answer. Try rephrasing.');
      return generation;
    } catch (error) {
      throw this.toUpstreamError(error);
    }
  }

  private async requestWithRetries(request: AiGenerationRequest, deadline: AbortSignal): Promise<ProviderReply> {
    for (let attempt = 0; ; attempt++) {
      try {
        return await this.request(request, deadline);
      } catch (error) {
        const delay = RETRY_DELAYS_MS[attempt];
        const isTransient = error instanceof ProviderHttpError && TRANSIENT_STATUSES.has(error.status);
        if (delay === undefined || !isTransient || deadline.aborted) throw error;
        this.log.warn('Provider is busy; retrying', { provider: this.providerName, attempt: attempt + 1, status: error.status, delayMs: delay });
        await new Promise((resolve) => setTimeout(resolve, delay));
      }
    }
  }

  private async request(request: AiGenerationRequest, deadline: AbortSignal): Promise<ProviderReply> {
    const response = await fetch(this.endpoint(), {
      method: 'POST',
      headers: { 'content-type': 'application/json', ...this.headers() },
      body: JSON.stringify(this.body(request)),
      signal: deadline,
    });
    if (!response.ok) throw new ProviderHttpError(response.status, (await response.text()).slice(0, 500));
    return this.readReply(await response.json());
  }

  private toUpstreamError(error: unknown): UpstreamError {
    if (error instanceof UpstreamError) return error;
    if (error instanceof ProviderHttpError) {
      this.log.warn('Provider request failed', { provider: this.providerName, model: this.model, status: error.status, detail: error.detail });
      if (error.status === 401 || error.status === 403)
        return new UpstreamError(`${this.providerName} rejected the workspace’s API key. An admin can update it in Settings → AI providers.`, error);
      if (error.status === 404 || error.status === 400)
        return new UpstreamError(`${this.providerName} didn’t accept the request. Check the model name in Settings → AI providers.`, error);
      if (TRANSIENT_STATUSES.has(error.status)) return new UpstreamError(`${this.providerName} is busy right now. Please try again in a minute.`, error);
    }
    return new UpstreamError(`${this.providerName} didn’t respond. Please try again in a moment.`, error);
  }
}
