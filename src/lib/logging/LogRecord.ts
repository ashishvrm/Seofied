import type { LogLevel } from './LogLevel';

export type LogSource = 'server' | 'browser' | 'proxy';

export type LogContext = Record<string, unknown>;

export type SerializedError = {
  name: string;
  message: string;
  stack?: string;
  code?: string;
  cause?: SerializedError;
};

/** One structured log line. Written as a single JSON object per line in the log files. */
export type LogRecord = {
  timestamp: string;
  level: LogLevel;
  message: string;
  source: LogSource;
  scope?: string;
  requestId?: string;
  userId?: string;
  route?: string;
  context?: LogContext;
  error?: SerializedError;
};
