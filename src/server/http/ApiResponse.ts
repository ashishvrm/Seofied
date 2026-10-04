import 'server-only';
import { NextResponse } from 'next/server';
import { REQUEST_ID_HEADER, type ApiErrorEnvelope, type ApiSuccessEnvelope } from '@/lib/http/ApiEnvelope';
import { ApiError, RateLimitError } from './ApiError';

const NO_STORE = 'no-store';

/** Builds responses in the shared envelope, always tagged with the request id. */
export class ApiResponse {
  static ok<T>(data: T, requestId: string, status = 200): NextResponse<ApiSuccessEnvelope<T>> {
    return NextResponse.json({ data }, { status, headers: ApiResponse.headers(requestId) });
  }

  static error(error: ApiError, requestId: string): NextResponse<ApiErrorEnvelope> {
    const headers = ApiResponse.headers(requestId);
    if (error instanceof RateLimitError) headers['retry-after'] = String(error.retryAfterSeconds);
    const body: ApiErrorEnvelope = { error: { code: error.code, message: error.message, requestId } };
    if (error.details !== undefined) body.error.details = error.details;
    return NextResponse.json(body, { status: error.status, headers });
  }

  private static headers(requestId: string): Record<string, string> {
    return { [REQUEST_ID_HEADER]: requestId, 'cache-control': NO_STORE };
  }
}
