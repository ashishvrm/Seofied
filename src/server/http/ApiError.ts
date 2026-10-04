export type ApiErrorCode =
  | 'bad_request'
  | 'validation_failed'
  | 'unauthorized'
  | 'forbidden'
  | 'not_found'
  | 'conflict'
  | 'rate_limited'
  | 'upstream_failed'
  | 'not_configured'
  | 'internal_error';

/**
 * An error that is safe to show the caller. Its message is user-facing; anything sensitive goes
 * in `cause`, which is logged but never returned.
 */
export class ApiError extends Error {
  constructor(
    readonly status: number,
    readonly code: ApiErrorCode,
    message: string,
    readonly details?: unknown,
    options?: { cause?: unknown },
  ) {
    super(message, options);
    this.name = 'ApiError';
  }

  get isServerFault(): boolean {
    return this.status >= 500;
  }
}

export class BadRequestError extends ApiError {
  constructor(message = 'The request could not be understood.') {
    super(400, 'bad_request', message);
  }
}

export class ValidationError extends ApiError {
  constructor(details: unknown, message = 'Some fields are missing or invalid.') {
    super(422, 'validation_failed', message, details);
  }
}

export class UnauthorizedError extends ApiError {
  constructor(message = 'Sign in to continue.') {
    super(401, 'unauthorized', message);
  }
}

export class ForbiddenError extends ApiError {
  constructor(message = 'You don’t have access to do that.') {
    super(403, 'forbidden', message);
  }
}

export class NotFoundError extends ApiError {
  constructor(message = 'We couldn’t find that.') {
    super(404, 'not_found', message);
  }
}

export class ConflictError extends ApiError {
  constructor(message: string) {
    super(409, 'conflict', message);
  }
}

export class RateLimitError extends ApiError {
  constructor(readonly retryAfterSeconds: number) {
    super(429, 'rate_limited', 'Too many requests. Please wait a moment and try again.');
  }
}

export class UpstreamError extends ApiError {
  constructor(message: string, cause?: unknown) {
    super(502, 'upstream_failed', message, undefined, { cause });
  }
}

export class NotConfiguredError extends ApiError {
  constructor(message: string) {
    super(503, 'not_configured', message);
  }
}
