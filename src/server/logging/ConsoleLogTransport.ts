import type { LogRecord } from '@/lib/logging/LogRecord';
import type { LogTransport } from './LogTransport';

const LEVEL_LABEL: Record<LogRecord['level'], string> = { debug: 'DEBUG', info: 'INFO ', warn: 'WARN ', error: 'ERROR', fatal: 'FATAL' };

/**
 * Mirrors records to the terminal. Pretty, one-line output in development; raw JSON in
 * production so a log collector reading stdout gets the same structure as the files.
 */
export class ConsoleLogTransport implements LogTransport {
  constructor(private readonly pretty: boolean) {}

  write(record: LogRecord): void {
    const output = this.pretty ? this.format(record) : JSON.stringify(record);
    if (record.level === 'error' || record.level === 'fatal') console.error(output);
    else if (record.level === 'warn') console.warn(output);
    else console.log(output);
  }

  private format(record: LogRecord): string {
    const time = record.timestamp.slice(11, 23);
    const scope = record.scope ? `[${record.scope}] ` : '';
    const request = record.requestId ? ` (req ${record.requestId.slice(0, 8)})` : '';
    const context = record.context ? ' ' + JSON.stringify(record.context) : '';
    const error = record.error ? `\n  ${record.error.name}: ${record.error.message}${record.error.stack ? '\n' + record.error.stack : ''}` : '';
    return `${time} ${LEVEL_LABEL[record.level]} ${scope}${record.message}${request}${context}${error}`;
  }
}
