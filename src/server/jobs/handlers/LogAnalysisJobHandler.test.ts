import { describe, expect, it, vi } from 'vitest';
import type { Logger } from '@/server/logging';
import { BotVerifier } from '@/server/serverLogs/BotVerifier';
import { LogFileError, type LogFileReader } from '@/server/serverLogs/LogFileReader';
import type { ServerSupabase } from '@/server/supabase/createServerSupabase';
import { NonRetryableJobError } from '../JobHandler';
import type { ClaimedJob } from '../JobQueue';
import { LogAnalysisJobHandler } from './LogAnalysisJobHandler';

const GOOGLEBOT = 'Mozilla/5.0 (compatible; Googlebot/2.1; +http://www.google.com/bot.html)';
const LOG = [
  `66.249.66.1 - - [10/Oct/2026:10:00:00 +0000] "GET /a HTTP/1.1" 200 10 "-" "${GOOGLEBOT}"`,
  `45.33.32.156 - - [10/Oct/2026:10:00:01 +0000] "GET /wp-login.php HTTP/1.1" 404 10 "-" "${GOOGLEBOT}"`,
  'garbage',
];

const job = (attempt = 1): ClaimedJob => ({ id: 'job-1', kind: 'log_analysis', workspaceId: 'w', clientId: 'c', payload: {}, attempt, maxAttempts: 2 });
const context = () => ({ log: { info: vi.fn() } as unknown as Logger, signal: new AbortController().signal, reportProgress: vi.fn() });

function setup(lines: () => AsyncGenerator<string>, source: unknown[] = [{ analysis_id: 'a-1', source_url: 'https://x/link', file_name: 'access.log' }]) {
  const saved: Record<string, unknown>[] = [];
  const rpc = vi.fn(async (name: string, args: Record<string, unknown>) => {
    if (name === 'job_log_analysis_source') return { data: source, error: null };
    saved.push(args);
    return { data: null, error: null };
  });
  const reader = { lines: vi.fn(lines) } as unknown as LogFileReader;
  const verifier = new BotVerifier({
    reverse: async (ip) => (ip === '66.249.66.1' ? ['crawl-66-249-66-1.googlebot.com'] : ['spoof.example']),
    addresses: async () => ['66.249.66.1'],
  });
  const handler = new LogAnalysisJobHandler({ rpc } as unknown as ServerSupabase, 'secret', 'worker-1', reader, () => verifier);
  return { handler, saved };
}

async function* from(lines: string[]) {
  yield* lines;
}

describe('LogAnalysisJobHandler', () => {
  it('reads the log, verifies Googlebot and saves the summary', async () => {
    const { handler, saved } = setup(() => from(LOG));
    expect(await handler.run(job(), context())).toEqual({ analysisId: 'a-1', lines: 3, parsed: 2 });
    expect(saved[0]).toMatchObject({ p_status: 'completed', p_total_lines: 3, p_parsed_lines: 2, p_period_start: '2026-10-10T10:00:00.000Z' });
    const summary = saved[0].p_summary as { crawlers: { key: string; hits: number; verifiedHits: number; fakeHits: number }[] };
    expect(summary.crawlers[0]).toMatchObject({ key: 'googlebot', hits: 1, verifiedHits: 1, fakeHits: 1 });
  });

  it('fails without retrying when nothing in the file is a log line', async () => {
    const { handler, saved } = setup(() => from(['hello', 'world']));
    await expect(handler.run(job(), context())).rejects.toBeInstanceOf(NonRetryableJobError);
    expect(saved[0]).toMatchObject({ p_status: 'failed', p_total_lines: 2 });
    expect(String(saved[0].p_failure)).toMatch(/Apache and Nginx/);
  });

  it('fails without retrying when the file can’t be read', async () => {
    const { handler, saved } = setup(async function* () {
      yield* [];
      throw new LogFileError('The uploaded file is no longer available.');
    });
    await expect(handler.run(job(), context())).rejects.toBeInstanceOf(NonRetryableJobError);
    expect(saved[0]).toMatchObject({ p_status: 'failed', p_failure: 'The uploaded file is no longer available.' });
  });

  it('retries other errors, recording the failure only on the last attempt', async () => {
    const failing = async function* (): AsyncGenerator<string> {
      yield* [];
      throw new Error('socket hang up');
    };
    const first = setup(failing);
    await expect(first.handler.run(job(1), context())).rejects.toThrow('socket hang up');
    expect(first.saved).toEqual([]);
    const last = setup(failing);
    await expect(last.handler.run(job(2), context())).rejects.toThrow('socket hang up');
    expect(last.saved[0]).toMatchObject({ p_status: 'failed' });
  });

  it('skips analyses that were deleted', async () => {
    const { handler } = setup(() => from(LOG), []);
    expect(await handler.run(job(), context())).toEqual({ skipped: 'The analysis was deleted or already finished.' });
  });
});
