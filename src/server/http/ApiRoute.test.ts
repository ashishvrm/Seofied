import { NextRequest } from 'next/server';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { z } from 'zod';

const auth = vi.hoisted(() => ({ user: null as { id: string } | null }));
const logged = vi.hoisted(() => ({ errors: [] as unknown[][], warnings: [] as unknown[][] }));

vi.mock('@/server/supabase/createServerSupabase', () => ({
  createServerSupabase: async () => ({ auth: { getUser: async () => ({ data: { user: auth.user } }) } }),
}));

vi.mock('@/server/logging', async () => {
  const { RequestContext } = await vi.importActual<typeof import('@/server/logging/RequestContext')>('@/server/logging/RequestContext');
  const log = {
    info: () => undefined,
    warn: (...args: unknown[]) => logged.warnings.push(args),
    error: (...args: unknown[]) => logged.errors.push(args),
    child: () => log,
  };
  return { logger: log, RequestContext };
});

const { ApiRoute } = await import('./ApiRoute');
const { ConflictError } = await import('./ApiError');

const USER = { id: '11111111-1111-4111-8111-111111111111' };
let routeCounter = 0;

/** Each test gets its own route name so the shared rate limiter starts fresh. */
const route = <TSchema extends z.ZodType, TAuth extends 'user' | 'optional' | 'none'>(options: { auth: TAuth; body?: TSchema; limit?: number }) =>
  new ApiRoute<TSchema, TAuth>({
    name: `test.route${++routeCounter}`,
    auth: options.auth,
    body: options.body,
    rateLimit: options.limit ? { limit: options.limit, windowMs: 60_000 } : undefined,
  });

const request = (init: { method?: string; body?: string; headers?: Record<string, string> } = {}) =>
  new NextRequest('https://app.seofied.test/api/thing', {
    method: init.method ?? 'POST',
    body: init.body,
    headers: { host: 'app.seofied.test', origin: 'https://app.seofied.test', 'content-type': 'application/json', ...init.headers },
  });

beforeEach(() => {
  auth.user = USER;
  logged.errors = [];
  logged.warnings = [];
});

describe('ApiRoute', () => {
  it('wraps the result in the data envelope with a request id and no caching', async () => {
    const response = await route({ auth: 'user' }).handle(async ({ user }) => ({ hello: user.id }))(request({ method: 'GET' }));
    expect(response.status).toBe(200);
    expect(await response.json()).toEqual({ data: { hello: USER.id } });
    expect(response.headers.get('x-request-id')).toMatch(/[0-9a-f-]{36}/);
    expect(response.headers.get('cache-control')).toBe('no-store');
  });

  it('keeps the caller’s request id', async () => {
    const response = await route({ auth: 'user' }).handle(async () => 'ok')(request({ method: 'GET', headers: { 'x-request-id': 'req-123' } }));
    expect(response.headers.get('x-request-id')).toBe('req-123');
  });

  it('requires a signed-in user when asked', async () => {
    auth.user = null;
    const handler = vi.fn();
    const response = await route({ auth: 'user' }).handle(handler)(request({ method: 'GET' }));
    expect(response.status).toBe(401);
    expect((await response.json()).error.code).toBe('unauthorized');
    expect(handler).not.toHaveBeenCalled();
  });

  it('allows anonymous callers on optional routes', async () => {
    auth.user = null;
    const response = await route({ auth: 'optional' }).handle(async ({ user }) => user)(request({ method: 'GET' }));
    expect(await response.json()).toEqual({ data: null });
  });

  it('refuses cross-site state-changing requests', async () => {
    const handler = vi.fn();
    const cross = await route({ auth: 'user' }).handle(handler)(request({ headers: { origin: 'https://evil.example' } }));
    expect(cross.status).toBe(403);
    const fetchSite = await route({ auth: 'user' }).handle(handler)(request({ headers: { origin: '', 'sec-fetch-site': 'cross-site' } }));
    expect(fetchSite.status).toBe(403);
    expect(handler).not.toHaveBeenCalled();
  });

  it('allows cross-site reads', async () => {
    const response = await route({ auth: 'user' }).handle(async () => 'ok')(request({ method: 'GET', headers: { origin: 'https://evil.example' } }));
    expect(response.status).toBe(200);
  });

  it('validates the JSON body and returns field errors', async () => {
    const schema = z.object({ name: z.string().min(2) });
    const ok = await route({ auth: 'user', body: schema }).handle(async ({ body }) => body.name)(request({ body: '{"name":"Maya"}' }));
    expect(await ok.json()).toEqual({ data: 'Maya' });

    const invalid = await route({ auth: 'user', body: schema }).handle(async () => 'never')(request({ body: '{"name":"M"}' }));
    expect(invalid.status).toBe(422);
    const envelope = await invalid.json();
    expect(envelope.error.code).toBe('validation_failed');
    expect(envelope.error.details.fieldErrors.name).toBeDefined();
  });

  it('rejects non-JSON, malformed and oversized bodies', async () => {
    const schema = z.object({});
    const handle = () => route({ auth: 'user', body: schema }).handle(async () => 'never');
    expect((await handle()(request({ body: 'name=x', headers: { 'content-type': 'text/plain' } }))).status).toBe(400);
    expect((await handle()(request({ body: '{oops' }))).status).toBe(400);
    expect((await handle()(request({ body: '{}', headers: { 'content-length': String(300 * 1024) } }))).status).toBe(400);
    expect((await handle()(request({ body: JSON.stringify({ padding: 'x'.repeat(300 * 1024) }) }))).status).toBe(400);
  });

  it('rate-limits per caller and says when to retry', async () => {
    const limited = route({ auth: 'user', limit: 2 }).handle(async () => 'ok');
    expect((await limited(request({ method: 'GET' }))).status).toBe(200);
    expect((await limited(request({ method: 'GET' }))).status).toBe(200);
    const third = await limited(request({ method: 'GET' }));
    expect(third.status).toBe(429);
    expect(Number(third.headers.get('retry-after'))).toBeGreaterThan(0);
  });

  it('passes safe errors through and logs them as warnings', async () => {
    const response = await route({ auth: 'user' }).handle(async () => {
      throw new ConflictError('That name is taken.');
    })(request({ method: 'GET' }));
    expect(response.status).toBe(409);
    expect((await response.json()).error.message).toBe('That name is taken.');
    expect(logged.warnings).toHaveLength(1);
  });

  it('hides unexpected errors from the caller but logs them', async () => {
    const response = await route({ auth: 'user' }).handle(async () => {
      throw new Error('connection string postgres://secret@db');
    })(request({ method: 'GET' }));
    expect(response.status).toBe(500);
    const text = await response.text();
    expect(text).not.toContain('secret');
    expect(JSON.parse(text).error.code).toBe('internal_error');
    expect(logged.errors).toHaveLength(1);
  });

  it('passes route params and returns Response objects as they are', async () => {
    const response = await route({ auth: 'user' }).handle<{ clientId: string }>(async ({ params }) => new Response(params.clientId, { status: 201 }))(
      request({ method: 'GET' }),
      { params: Promise.resolve({ clientId: 'abc' }) },
    );
    expect(response.status).toBe(201);
    expect(await response.text()).toBe('abc');
  });
});
