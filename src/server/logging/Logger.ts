import 'server-only';
import { ErrorSerializer } from '@/lib/logging/ErrorSerializer';
import { isLevelEnabled, type LogLevel } from '@/lib/logging/LogLevel';
import type { LogContext, LogRecord, LogSource } from '@/lib/logging/LogRecord';
import { LogRedactor } from '@/lib/logging/LogRedactor';
import type { LogTransport } from './LogTransport';
import { RequestContext } from './RequestContext';

type LoggerOptions = { minimumLevel: LogLevel; transports: LogTransport[]; scope?: string; source?: LogSource };

/**
 * Structured server logger. Every record carries the request id and user from RequestContext,
 * is redacted for secrets, and is fanned out to all transports (files + console).
 *
 *   const log = logger.child('copilot');
 *   log.info('Answered question', { clientId });
 *   log.error('Gemini call failed', error, { model });
 */
export class Logger {
  constructor(private readonly options: LoggerOptions) {}

  /** A logger whose records are tagged with a scope, e.g. the module or route name. */
  child(scope: string): Logger {
    const parentScope = this.options.scope;
    return new Logger({ ...this.options, scope: parentScope ? `${parentScope}.${scope}` : scope });
  }

  debug(message: string, context?: LogContext): void {
    this.log('debug', message, undefined, context);
  }

  info(message: string, context?: LogContext): void {
    this.log('info', message, undefined, context);
  }

  warn(message: string, context?: LogContext): void {
    this.log('warn', message, undefined, context);
  }

  error(message: string, error?: unknown, context?: LogContext): void {
    this.log('error', message, error, context);
  }

  fatal(message: string, error?: unknown, context?: LogContext): void {
    this.log('fatal', message, error, context);
  }

  /** Writes a record that originated elsewhere (e.g. the browser) with this logger's transports. */
  writeExternal(record: LogRecord): void {
    if (!isLevelEnabled(record.level, this.options.minimumLevel)) return;
    this.dispatch(LogRedactor.redact(record));
  }

  private log(level: LogLevel, message: string, error: unknown, context?: LogContext): void {
    if (!isLevelEnabled(level, this.options.minimumLevel)) return;
    const request = RequestContext.current();
    const record: LogRecord = {
      timestamp: new Date().toISOString(),
      level,
      message: LogRedactor.redactText(message),
      source: this.options.source ?? 'server',
      scope: this.options.scope,
      requestId: request?.requestId,
      userId: request?.userId,
      route: request?.route,
      context: context ? LogRedactor.redact(context) : undefined,
      error: error === undefined ? undefined : LogRedactor.redact(ErrorSerializer.serialize(error)),
    };
    this.dispatch(record);
  }

  private dispatch(record: LogRecord): void {
    for (const transport of this.options.transports) {
      try {
        transport.write(record);
      } catch {
        // A failing transport must never break the request that is logging.
      }
    }
  }
}
