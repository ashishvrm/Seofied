import 'server-only';
import fs from 'node:fs';
import path from 'node:path';
import { isErrorLevel } from '@/lib/logging/LogLevel';
import type { LogRecord } from '@/lib/logging/LogRecord';
import type { LogTransport } from './LogTransport';

const DAY_IN_MS = 24 * 60 * 60 * 1000;
const LOG_FILE_PATTERN = /^(app|error)-(\d{4}-\d{2}-\d{2})\.log$/;

type FileTransportOptions = { directory: string; retentionDays: number };

/**
 * Writes JSON lines to daily files in the log directory:
 *   app-YYYY-MM-DD.log    every record
 *   error-YYYY-MM-DD.log  error and fatal records only, for fast triage
 * Files older than the retention window are deleted when the day rolls over. If the directory
 * is not writable (for example on a read-only host) the transport disables itself.
 */
export class FileLogTransport implements LogTransport {
  private currentDay = '';
  private appStream: fs.WriteStream | null = null;
  private errorStream: fs.WriteStream | null = null;
  private disabled = false;

  constructor(private readonly options: FileTransportOptions) {}

  write(record: LogRecord): void {
    if (this.disabled) return;
    try {
      this.rotateIfNewDay(record.timestamp.slice(0, 10));
      const line = JSON.stringify(record) + '\n';
      this.appStream?.write(line);
      if (isErrorLevel(record.level)) this.errorStream?.write(line);
    } catch (error) {
      this.disable(error);
    }
  }

  private rotateIfNewDay(day: string): void {
    if (day === this.currentDay && this.appStream) return;
    this.closeStreams();
    fs.mkdirSync(this.options.directory, { recursive: true });
    this.currentDay = day;
    this.appStream = this.openStream(`app-${day}.log`);
    this.errorStream = this.openStream(`error-${day}.log`);
    this.deleteExpiredFiles();
  }

  private openStream(fileName: string): fs.WriteStream {
    const stream = fs.createWriteStream(path.join(this.options.directory, fileName), { flags: 'a' });
    stream.on('error', (error) => this.disable(error));
    return stream;
  }

  private deleteExpiredFiles(): void {
    const oldestKept = Date.now() - this.options.retentionDays * DAY_IN_MS;
    for (const fileName of fs.readdirSync(this.options.directory)) {
      const match = LOG_FILE_PATTERN.exec(fileName);
      if (match && Date.parse(match[2]) < oldestKept) fs.rmSync(path.join(this.options.directory, fileName), { force: true });
    }
  }

  private closeStreams(): void {
    this.appStream?.end();
    this.errorStream?.end();
    this.appStream = null;
    this.errorStream = null;
  }

  private disable(error: unknown): void {
    if (this.disabled) return;
    this.disabled = true;
    this.closeStreams();
    console.warn('[logging] File logging disabled:', error instanceof Error ? error.message : error);
  }
}
