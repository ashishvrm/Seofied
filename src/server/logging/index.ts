import 'server-only';
import { ServerConfig } from '@/server/config/ServerConfig';
import { ConsoleLogTransport } from './ConsoleLogTransport';
import { FileLogTransport } from './FileLogTransport';
import { Logger } from './Logger';

// One logger per server process. Kept on globalThis so dev hot-reloads reuse the open files.
const globalForLogger = globalThis as typeof globalThis & { seofiedLogger?: Logger };

function createRootLogger(): Logger {
  return new Logger({
    minimumLevel: ServerConfig.logLevel,
    transports: [
      new FileLogTransport({ directory: ServerConfig.logDirectory, retentionDays: ServerConfig.logRetentionDays }),
      new ConsoleLogTransport(!ServerConfig.isProduction),
    ],
  });
}

export const logger: Logger = (globalForLogger.seofiedLogger ??= createRootLogger());

export { Logger } from './Logger';
export { RequestContext } from './RequestContext';
