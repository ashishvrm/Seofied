import 'server-only';
import { identifyVisitor } from '@/domain/serverLogs/crawlers';
import { LogLineParser } from '@/domain/serverLogs/LogLineParser';
import { LogSummaryBuilder, type Verification } from '@/domain/serverLogs/LogSummaryBuilder';
import type { LogSummary } from '@/domain/serverLogs/logSummary';
import { BotVerifier } from '@/server/serverLogs/BotVerifier';
import { LogFileError, type LogFileReader } from '@/server/serverLogs/LogFileReader';
import type { ServerSupabase } from '@/server/supabase/createServerSupabase';
import type { Json } from '@/lib/supabase/database.types';
import { NonRetryableJobError, type JobContext, type JobHandler } from '../JobHandler';
import type { ClaimedJob } from '../JobQueue';

const PROGRESS_EVERY_LINES = 50_000;
const ABORT_CHECK_EVERY_LINES = 1_000;
const MAX_LINES = 10_000_000;
const UNRECOGNISED =
  'No lines in this file look like a web server log. We read Apache and Nginx (combined or common), IIS and CloudFront (W3C extended) and JSON-per-line logs such as Cloudflare’s.';

type Analysis = { summary: LogSummary; periodStart: Date | null; periodEnd: Date | null; totalLines: number; parsedLines: number; truncated: boolean };

/**
 * Analyses one uploaded server log: streams it, recognises each request's crawler, checks search
 * crawlers' addresses by DNS, and saves only the aggregate summary (no addresses, no query strings).
 */
export class LogAnalysisJobHandler implements JobHandler {
  readonly kind = 'log_analysis';
  readonly leaseSeconds = 300;

  constructor(
    private readonly supabase: ServerSupabase,
    private readonly jobSecret: string,
    private readonly workerId: string,
    private readonly reader: LogFileReader,
    private readonly createVerifier: () => BotVerifier = () => new BotVerifier(),
  ) {}

  async run(job: ClaimedJob, context: JobContext): Promise<Record<string, unknown>> {
    const { data, error } = await this.supabase.rpc('job_log_analysis_source', { p_job_secret: this.jobSecret, p_job_id: job.id, p_worker: this.workerId });
    if (error) throw new Error(`Reading the log analysis failed: ${error.message}`);
    const source = data?.[0];
    if (!source) return { skipped: 'The analysis was deleted or already finished.' };

    try {
      const analysis = await this.analyse(source.source_url, context);
      if (analysis.parsedLines === 0) return await this.giveUp(job, UNRECOGNISED, analysis.totalLines);
      await this.save(job, 'completed', analysis.truncated ? `Only the first ${MAX_LINES.toLocaleString('en')} lines were read.` : '', analysis);
      context.log.info('Server log analysed', { analysisId: source.analysis_id, lines: analysis.totalLines, parsed: analysis.parsedLines });
      return { analysisId: source.analysis_id, lines: analysis.totalLines, parsed: analysis.parsedLines };
    } catch (failure) {
      if (failure instanceof NonRetryableJobError) throw failure;
      if (failure instanceof LogFileError) return this.giveUp(job, failure.message);
      if (!context.signal.aborted && job.attempt >= job.maxAttempts) await this.save(job, 'failed', 'The log couldn’t be read. Try uploading it again.');
      throw failure;
    }
  }

  private async analyse(sourceUrl: string, context: JobContext): Promise<Analysis> {
    const parser = new LogLineParser();
    const builder = new LogSummaryBuilder();
    const verifier = this.createVerifier();
    let totalLines = 0;
    let parsedLines = 0;
    let truncated = false;
    context.reportProgress({ step: 'Reading the log', lines: 0 });
    for await (const line of this.reader.lines(sourceUrl, context.signal)) {
      if (totalLines >= MAX_LINES) {
        truncated = true;
        break;
      }
      totalLines += 1;
      if (totalLines % ABORT_CHECK_EVERY_LINES === 0) context.signal.throwIfAborted();
      if (totalLines % PROGRESS_EVERY_LINES === 0) context.reportProgress({ step: 'Reading the log', lines: totalLines });
      const parsed = parser.parse(line);
      if (!parsed) continue;
      parsedLines += 1;
      const visitor = identifyVisitor(parsed.entry.userAgent);
      const verification: Verification = visitor.kind === 'crawler' ? await verifier.verify(visitor.crawler, parsed.entry.ip) : 'unchecked';
      builder.add(parsed, visitor, verification);
    }
    context.log.info('Crawler addresses checked', { lookups: verifier.lookups });
    return { ...builder.build(), totalLines, parsedLines, truncated };
  }

  private async giveUp(job: ClaimedJob, reason: string, totalLines = 0): Promise<never> {
    await this.save(job, 'failed', reason, null, totalLines);
    throw new NonRetryableJobError(reason);
  }

  private async save(job: ClaimedJob, status: 'completed' | 'failed', note: string, analysis: Analysis | null = null, totalLines = 0): Promise<void> {
    const { error } = await this.supabase.rpc('job_save_log_analysis', {
      p_job_secret: this.jobSecret,
      p_job_id: job.id,
      p_worker: this.workerId,
      p_status: status,
      p_failure: note,
      p_summary: analysis ? (analysis.summary as unknown as Json) : undefined,
      p_period_start: analysis?.periodStart?.toISOString(),
      p_period_end: analysis?.periodEnd?.toISOString(),
      p_total_lines: analysis?.totalLines ?? totalLines,
      p_parsed_lines: analysis?.parsedLines ?? 0,
    });
    if (error) throw new Error(`Saving the log analysis failed: ${error.message}`);
  }
}
