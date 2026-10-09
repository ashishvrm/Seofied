import { clientLogger } from '@/lib/logging/ClientLogger';
import type { ApiEnvelope } from './ApiEnvelope';

/** An API call failed; `message` is safe to show, `requestId` helps find the server log entry. */
export class ApiRequestError extends Error {
  constructor(
    message: string,
    readonly status: number,
    readonly code: string,
    readonly requestId?: string,
  ) {
    super(message);
    this.name = 'ApiRequestError';
  }
}

/** Calls this app's own API routes and unwraps their `{ data }` / `{ error }` envelope. */
export class ApiClient {
  async get<TResponse>(path: string): Promise<TResponse> {
    return this.request<TResponse>(path, { method: 'GET' });
  }

  async post<TResponse>(path: string, body: unknown): Promise<TResponse> {
    return this.request<TResponse>(path, { method: 'POST', body: JSON.stringify(body) });
  }

  async put<TResponse>(path: string, body: unknown): Promise<TResponse> {
    return this.request<TResponse>(path, { method: 'PUT', body: JSON.stringify(body) });
  }

  async delete<TResponse>(path: string): Promise<TResponse> {
    return this.request<TResponse>(path, { method: 'DELETE' });
  }

  private async request<TResponse>(path: string, init: RequestInit): Promise<TResponse> {
    let response: Response;
    try {
      response = await fetch(path, { ...init, headers: { 'content-type': 'application/json' }, credentials: 'same-origin' });
    } catch (networkError) {
      clientLogger.warn('API request could not reach the server', { path, reason: String(networkError) });
      throw new ApiRequestError('We couldn’t reach Seofied. Check your connection and try again.', 0, 'network_error');
    }
    const envelope = (await response.json().catch(() => null)) as ApiEnvelope<TResponse> | null;
    if (response.ok && envelope && 'data' in envelope) return envelope.data;

    const error = envelope && 'error' in envelope ? envelope.error : null;
    clientLogger.warn('API request failed', { path, status: response.status, code: error?.code, requestId: error?.requestId });
    throw new ApiRequestError(error?.message ?? 'Something went wrong. Please try again.', response.status, error?.code ?? 'unknown', error?.requestId);
  }
}

export const apiClient = new ApiClient();
