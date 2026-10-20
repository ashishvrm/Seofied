import 'server-only';
import { Readable, pipeline } from 'node:stream';
import type { ReadableStream as WebReadableStream } from 'node:stream/web';
import zlib from 'node:zlib';
import { MAX_LOG_FILE_BYTES } from '@/domain/serverLogs/logSummary';

const SIGNED_PATH = '/storage/v1/object/sign/server-logs/';
/** A gzip file can expand a lot; beyond this it's not a log we want to read. */
const MAX_DECOMPRESSED_BYTES = 2 * 1024 ** 3;
/** Longer lines are skipped rather than held in memory. */
const MAX_LINE_CHARS = 64 * 1024;
const GZIP_MAGIC = [0x1f, 0x8b];

/** The file can't be read and retrying won't help (expired link, deleted file, too large). */
export class LogFileError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'LogFileError';
  }
}

type Fetcher = (url: string, init: RequestInit) => Promise<Response>;

/**
 * Streams an uploaded log, line by line, from the signed storage link its uploader made. Only
 * links to our own Supabase storage are followed (no redirects), plain or gzipped files are both
 * read, and size limits keep a hostile file from exhausting the worker.
 */
export class LogFileReader {
  constructor(
    private readonly storageOrigin: string,
    private readonly fetcher: Fetcher = (url, init) => fetch(url, init),
  ) {}

  async *lines(sourceUrl: string, signal: AbortSignal): AsyncGenerator<string> {
    const decoder = new TextDecoder('utf-8');
    let pending = '';
    let skipping = false;
    let bytes = 0;
    for await (const chunk of LogFileReader.readable(await this.open(sourceUrl, signal))) {
      bytes += chunk.length;
      if (bytes > MAX_DECOMPRESSED_BYTES) throw new LogFileError('The file expands to more than 2 GB. Split it into smaller files.');
      const text = pending + decoder.decode(chunk, { stream: true });
      let start = 0;
      for (let newline = text.indexOf('\n'); newline !== -1; newline = text.indexOf('\n', start)) {
        if (!skipping && newline - start <= MAX_LINE_CHARS) yield text.slice(start, newline).replace(/\r$/, '');
        skipping = false;
        start = newline + 1;
      }
      pending = text.slice(start);
      if (pending.length > MAX_LINE_CHARS) {
        pending = '';
        skipping = true;
      }
    }
    pending += decoder.decode();
    if (pending && !skipping && pending.length <= MAX_LINE_CHARS) yield pending;
  }

  /** A damaged gzip file is the file's problem, not one a retry fixes. */
  private static async *readable(chunks: AsyncIterable<Buffer>): AsyncGenerator<Buffer> {
    try {
      yield* chunks;
    } catch (error) {
      if (String((error as NodeJS.ErrnoException)?.code ?? '').startsWith('Z_'))
        throw new LogFileError('The file looks gzipped but is damaged. Compress it again or upload it uncompressed.');
      throw error;
    }
  }

  /** Accepts only a signed download link for the log bucket on our own storage. */
  assertTrusted(sourceUrl: string): void {
    let url: URL;
    try {
      url = new URL(sourceUrl);
    } catch {
      throw new LogFileError('The download link isn’t valid.');
    }
    if (url.origin !== new URL(this.storageOrigin).origin || !url.pathname.startsWith(SIGNED_PATH) || url.username || url.password)
      throw new LogFileError('The download link doesn’t point to this workspace’s log storage.');
  }

  private async open(sourceUrl: string, signal: AbortSignal): Promise<AsyncIterable<Buffer>> {
    this.assertTrusted(sourceUrl);
    const response = await this.fetcher(sourceUrl, { redirect: 'error', signal });
    if (response.status === 400 || response.status === 403 || response.status === 404)
      throw new LogFileError('The uploaded file is no longer available (its download link expired or it was deleted). Upload it again.');
    if (!response.ok || !response.body) throw new Error(`Downloading the log failed with HTTP ${response.status}.`);
    const declared = Number(response.headers.get('content-length'));
    if (declared > MAX_LOG_FILE_BYTES) throw new LogFileError('The file is larger than 50 MB.');

    const raw = Readable.fromWeb(response.body as WebReadableStream<Uint8Array>);
    const iterator = raw[Symbol.asyncIterator]() as AsyncIterator<Uint8Array>;
    const first = await iterator.next();
    if (first.done) return Readable.from([]);
    const head = Buffer.from(first.value);
    let downloaded = 0;
    const replay = Readable.from(
      (async function* () {
        for (let next: IteratorResult<Uint8Array> = first; !next.done; next = await iterator.next()) {
          downloaded += next.value.length;
          if (downloaded > MAX_LOG_FILE_BYTES) throw new LogFileError('The file is larger than 50 MB.');
          yield Buffer.from(next.value);
        }
      })(),
    );
    if (head[0] !== GZIP_MAGIC[0] || head[1] !== GZIP_MAGIC[1]) return replay;
    const gunzip = zlib.createGunzip();
    pipeline(replay, gunzip, () => undefined);
    return gunzip;
  }
}
