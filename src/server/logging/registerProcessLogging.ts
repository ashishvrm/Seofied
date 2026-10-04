import 'server-only';
import { logger } from './index';

/** Logs server start and anything the process would otherwise crash or warn about silently. */
export function registerProcessLogging(): void {
  logger.info('Server started', { nodeVersion: process.version, environment: process.env.NODE_ENV });
  process.on('unhandledRejection', (reason) => logger.error('Unhandled promise rejection', reason));
  process.on('uncaughtException', (error) => logger.fatal('Uncaught exception', error));
}
