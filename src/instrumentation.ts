import type { Instrumentation } from 'next';

/** Runs once per server start. Logging is Node-only (it writes files). */
export async function register(): Promise<void> {
  if (process.env.NEXT_RUNTIME !== 'nodejs') return;
  const { logger } = await import('@/server/logging');
  logger.info('Server started', { nodeVersion: process.version, environment: process.env.NODE_ENV });

  process.on('unhandledRejection', (reason) => logger.error('Unhandled promise rejection', reason));
  process.on('uncaughtException', (error) => logger.fatal('Uncaught exception', error));
}

/** Every error Next.js catches while rendering, in route handlers, actions or the proxy. */
export const onRequestError: Instrumentation.onRequestError = async (error, request, context) => {
  if (process.env.NEXT_RUNTIME !== 'nodejs') return;
  const { logger } = await import('@/server/logging');
  const digest = typeof error === 'object' && error !== null && 'digest' in error ? String(error.digest) : undefined;
  logger.child('next').error('Unhandled request error', error, {
    path: request.path,
    method: request.method,
    routePath: context.routePath,
    routeType: context.routeType,
    digest,
  });
};
