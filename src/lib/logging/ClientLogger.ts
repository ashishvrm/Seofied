import { ErrorSerializer } from './ErrorSerializer';
import type { LogLevel } from './LogLevel';
import type { LogContext, SerializedError } from './LogRecord';

export const CLIENT_LOG_ENDPOINT = '/api/logs';

/** What the browser sends to the server for each entry (see app/api/logs). */
export type ClientLogEntry = {
  level: Exclude<LogLevel, 'debug' | 'fatal'>;
  message: string;
  timestamp: string;
  page: string;
  tabId: string;
  context?: LogContext;
  error?: SerializedError;
};

const FLUSH_DELAY_MS = 2000;
const MAX_BATCH_SIZE = 20;
const MAX_ENTRIES_PER_MINUTE = 30;
const DUPLICATE_WINDOW_MS = 10_000;

/**
 * Browser logger. Warnings and errors are batched and shipped to the server, where they land in
 * the same log files as server records (source "browser"). Everything also goes to the console
 * in development. Duplicate bursts and floods are dropped so a render loop can't spam the logs.
 */
class ClientLogger {
  private readonly tabId = typeof crypto !== 'undefined' && 'randomUUID' in crypto ? crypto.randomUUID() : String(Math.random());
  private queue: ClientLogEntry[] = [];
  private flushTimer: ReturnType<typeof setTimeout> | null = null;
  private recentMessages = new Map<string, number>();
  private sentThisMinute = 0;
  private minuteStartedAt = Date.now();

  info(message: string, context?: LogContext): void {
    this.consoleOutput('info', message, context);
  }

  warn(message: string, context?: LogContext): void {
    this.consoleOutput('warn', message, context);
    this.enqueue('warn', message, undefined, context);
  }

  error(message: string, error?: unknown, context?: LogContext): void {
    this.consoleOutput('error', message, context, error);
    this.enqueue('error', message, error, context);
  }

  /** Sends whatever is queued right away (used when the page is being hidden or closed). */
  flush(): void {
    if (this.flushTimer) clearTimeout(this.flushTimer);
    this.flushTimer = null;
    if (!this.queue.length || typeof window === 'undefined') return;
    const batch = this.queue.splice(0, MAX_BATCH_SIZE);
    const payload = JSON.stringify({ entries: batch });
    const sentWithBeacon =
      typeof navigator.sendBeacon === 'function' && navigator.sendBeacon(CLIENT_LOG_ENDPOINT, new Blob([payload], { type: 'application/json' }));
    if (!sentWithBeacon) {
      void fetch(CLIENT_LOG_ENDPOINT, { method: 'POST', headers: { 'content-type': 'application/json' }, body: payload, keepalive: true }).catch(
        () => undefined,
      );
    }
    if (this.queue.length) this.scheduleFlush();
  }

  private enqueue(level: ClientLogEntry['level'], message: string, error?: unknown, context?: LogContext): void {
    if (typeof window === 'undefined' || this.isDuplicate(level, message) || this.isOverBudget()) return;
    this.queue.push({
      level,
      message: message.slice(0, 1000),
      timestamp: new Date().toISOString(),
      page: window.location.pathname,
      tabId: this.tabId,
      context,
      error: error === undefined ? undefined : ErrorSerializer.serialize(error),
    });
    this.scheduleFlush();
  }

  private scheduleFlush(): void {
    this.flushTimer ??= setTimeout(() => this.flush(), FLUSH_DELAY_MS);
  }

  private isDuplicate(level: string, message: string): boolean {
    const key = level + message;
    const now = Date.now();
    const lastSeen = this.recentMessages.get(key);
    this.recentMessages.set(key, now);
    if (this.recentMessages.size > 200) this.recentMessages = new Map([...this.recentMessages].slice(-100));
    return lastSeen !== undefined && now - lastSeen < DUPLICATE_WINDOW_MS;
  }

  private isOverBudget(): boolean {
    const now = Date.now();
    if (now - this.minuteStartedAt > 60_000) {
      this.minuteStartedAt = now;
      this.sentThisMinute = 0;
    }
    this.sentThisMinute += 1;
    return this.sentThisMinute > MAX_ENTRIES_PER_MINUTE;
  }

  private consoleOutput(level: 'info' | 'warn' | 'error', message: string, context?: LogContext, error?: unknown): void {
    if (process.env.NODE_ENV === 'production' && level === 'info') return;
    const args: unknown[] = [`[seofied] ${message}`];
    if (context) args.push(context);
    if (error) args.push(error);
    console[level](...args);
  }
}

export const clientLogger = new ClientLogger();
