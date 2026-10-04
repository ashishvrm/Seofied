import 'server-only';
import type { User } from '@supabase/supabase-js';
import type { NextRequest } from 'next/server';
import { z } from 'zod';
import { REQUEST_ID_HEADER } from '@/lib/http/ApiEnvelope';
import { logger, RequestContext, type Logger } from '@/server/logging';
import { createServerSupabase, type ServerSupabase } from '@/server/supabase/createServerSupabase';
import { ApiError, BadRequestError, ForbiddenError, RateLimitError, UnauthorizedError, ValidationError } from './ApiError';
import { ApiResponse } from './ApiResponse';
import { rateLimiter, type RateLimitPolicy } from './RateLimiter';
import { RequestInspector } from './RequestInspector';

/** `user`: a signed-in person is required. `optional`: the user is resolved if present. */
type AuthRequirement = 'user' | 'optional' | 'none';

const MAX_JSON_BODY_BYTES = 256 * 1024;
const DEFAULT_RATE_LIMIT: RateLimitPolicy = { limit: 60, windowMs: 60_000 };

type ApiRouteOptions<TBodySchema extends z.ZodType> = {
  /** Stable name used in logs and rate-limit keys, e.g. "copilot.ask". */
  name: string;
  auth: AuthRequirement;
  body?: TBodySchema;
  rateLimit?: RateLimitPolicy;
};

type AuthenticatedUser<TAuth extends AuthRequirement> = TAuth extends 'user' ? User : User | null;

export type ApiHandlerContext<TBody, TAuth extends AuthRequirement, TParams = Record<string, never>> = {
  request: NextRequest;
  /** Dynamic route segments, e.g. { clientId } for /api/clients/[clientId]/…. */
  params: TParams;
  body: TBody;
  user: AuthenticatedUser<TAuth>;
  supabase: ServerSupabase;
  log: Logger;
  requestId: string;
};

/**
 * Declares an API route with every cross-cutting concern handled the same way:
 * request ids, structured logging, same-origin (CSRF) checks, rate limiting, authentication,
 * body validation and a uniform error envelope. Handlers only contain the business logic.
 *
 *   export const POST = new ApiRoute({ name: 'copilot.ask', auth: 'user', body: AskSchema })
 *     .handle(async ({ body, user }) => copilot.answer(body, user));
 */
export class ApiRoute<TBodySchema extends z.ZodType = z.ZodUndefined, TAuth extends AuthRequirement = 'user'> {
  private readonly log: Logger;

  constructor(private readonly options: ApiRouteOptions<TBodySchema> & { auth: TAuth }) {
    this.log = logger.child(`api.${options.name}`);
  }

  handle<TParams extends Record<string, string> = Record<string, never>>(
    handler: (context: ApiHandlerContext<z.infer<TBodySchema>, TAuth, TParams>) => Promise<unknown>,
  ) {
    return (request: NextRequest, routeContext?: { params: Promise<TParams> }): Promise<Response> => {
      const requestId = request.headers.get(REQUEST_ID_HEADER) || crypto.randomUUID();
      return RequestContext.run({ requestId, route: request.nextUrl.pathname, method: request.method }, async () =>
        this.execute(request, requestId, (await routeContext?.params) ?? ({} as TParams), handler),
      );
    };
  }

  private async execute<TParams>(
    request: NextRequest,
    requestId: string,
    params: TParams,
    handler: (context: ApiHandlerContext<z.infer<TBodySchema>, TAuth, TParams>) => Promise<unknown>,
  ): Promise<Response> {
    const startedAt = performance.now();
    const inspector = new RequestInspector(request);
    try {
      this.assertSameOrigin(request, inspector);
      const supabase = await createServerSupabase();
      const user = await this.resolveUser(supabase);
      this.enforceRateLimit(user?.id ?? inspector.clientAddress);
      const body = await this.parseBody(request, inspector);
      const result = await handler({ request, params, body, user: user as AuthenticatedUser<TAuth>, supabase, log: this.log, requestId });
      const response = result instanceof Response ? result : ApiResponse.ok(result, requestId);
      this.logCompletion(request, response.status, startedAt);
      return response;
    } catch (thrown) {
      const apiError = this.toApiError(thrown);
      this.logFailure(request, apiError, thrown, startedAt);
      return ApiResponse.error(apiError, requestId);
    }
  }

  private assertSameOrigin(request: NextRequest, inspector: RequestInspector): void {
    const isStateChanging = !['GET', 'HEAD', 'OPTIONS'].includes(request.method);
    if (isStateChanging && !inspector.isSameOrigin) throw new ForbiddenError('Cross-site requests are not allowed.');
  }

  private async resolveUser(supabase: ServerSupabase): Promise<User | null> {
    if (this.options.auth === 'none') return null;
    const { data } = await supabase.auth.getUser();
    if (data.user) RequestContext.setUserId(data.user.id);
    if (this.options.auth === 'user' && !data.user) throw new UnauthorizedError();
    return data.user;
  }

  private enforceRateLimit(callerKey: string): void {
    const policy = this.options.rateLimit ?? DEFAULT_RATE_LIMIT;
    const retryAfterSeconds = rateLimiter.consume(`${this.options.name}:${callerKey}`, policy);
    if (retryAfterSeconds > 0) throw new RateLimitError(retryAfterSeconds);
  }

  private async parseBody(request: NextRequest, inspector: RequestInspector): Promise<z.infer<TBodySchema>> {
    const schema = this.options.body;
    if (!schema) return undefined as z.infer<TBodySchema>;
    if (!inspector.isJson) throw new BadRequestError('Send the request body as JSON.');
    const declaredLength = Number(request.headers.get('content-length') || 0);
    if (declaredLength > MAX_JSON_BODY_BYTES) throw new BadRequestError('The request body is too large.');

    const raw = await request.text();
    if (raw.length > MAX_JSON_BODY_BYTES) throw new BadRequestError('The request body is too large.');
    let json: unknown;
    try {
      json = raw ? JSON.parse(raw) : {};
    } catch {
      throw new BadRequestError('The request body is not valid JSON.');
    }
    const parsed = schema.safeParse(json);
    if (!parsed.success) throw new ValidationError(z.flattenError(parsed.error));
    return parsed.data;
  }

  private toApiError(thrown: unknown): ApiError {
    if (thrown instanceof ApiError) return thrown;
    return new ApiError(500, 'internal_error', 'Something went wrong on our side. Please try again.', undefined, { cause: thrown });
  }

  private logCompletion(request: NextRequest, status: number, startedAt: number): void {
    this.log.info('Request completed', { method: request.method, status, durationMs: Math.round(performance.now() - startedAt) });
  }

  private logFailure(request: NextRequest, apiError: ApiError, thrown: unknown, startedAt: number): void {
    const context = { method: request.method, status: apiError.status, code: apiError.code, durationMs: Math.round(performance.now() - startedAt) };
    if (apiError.isServerFault) this.log.error(apiError.message, apiError.cause ?? thrown, context);
    else this.log.warn(`Request rejected: ${apiError.message}`, context);
  }
}
