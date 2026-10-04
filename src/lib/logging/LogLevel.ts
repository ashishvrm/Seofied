export const LOG_LEVELS = ['debug', 'info', 'warn', 'error', 'fatal'] as const;

export type LogLevel = (typeof LOG_LEVELS)[number];

const SEVERITY: Record<LogLevel, number> = { debug: 10, info: 20, warn: 30, error: 40, fatal: 50 };

export function isLevelEnabled(level: LogLevel, minimumLevel: LogLevel): boolean {
  return SEVERITY[level] >= SEVERITY[minimumLevel];
}

export function isErrorLevel(level: LogLevel): boolean {
  return SEVERITY[level] >= SEVERITY.error;
}
