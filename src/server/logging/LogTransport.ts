import type { LogRecord } from '@/lib/logging/LogRecord';

/** Somewhere log records are written. Transports must never throw. */
export interface LogTransport {
  write(record: LogRecord): void;
}
