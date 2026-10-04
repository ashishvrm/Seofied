import 'server-only';
import { AsyncLocalStorage } from 'node:async_hooks';

export type RequestContextValues = {
  requestId: string;
  route?: string;
  method?: string;
  userId?: string;
};

// Next.js bundles instrumentation, proxy and routes as separate module graphs; sharing the
// storage through globalThis keeps one request context visible to all of them.
const globalForRequestContext = globalThis as typeof globalThis & { seofiedRequestStorage?: AsyncLocalStorage<RequestContextValues> };

/**
 * Carries the current request's id and user through async calls, so every log line written
 * while handling a request can be correlated without passing a logger around.
 */
export class RequestContext {
  private static readonly storage = (globalForRequestContext.seofiedRequestStorage ??= new AsyncLocalStorage<RequestContextValues>());

  static run<T>(values: RequestContextValues, work: () => T): T {
    return RequestContext.storage.run(values, work);
  }

  static current(): RequestContextValues | undefined {
    return RequestContext.storage.getStore();
  }

  /** Records the authenticated user on the active request once it is known. */
  static setUserId(userId: string): void {
    const values = RequestContext.storage.getStore();
    if (values) values.userId = userId;
  }
}
