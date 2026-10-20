import { LOG_ANALYSIS_STATUSES, logSummarySchema, type LogAnalysis } from '@/domain/serverLogs/logSummary';
import type { Tables } from '@/lib/supabase/database.types';
import { clientLogger } from '@/lib/logging/ClientLogger';
import { z } from 'zod';
import { DataAccessError } from '../DataAccessError';
import { SupabaseRepository } from './SupabaseRepository';

const BUCKET = 'server-logs';
const COLUMNS =
  'id, file_name, file_path, file_bytes, file_removed, status, failure_reason, period_start, period_end, total_lines, parsed_lines, summary, created_at, finished_at';
const HISTORY_LIMIT = 20;
/** Long enough for the worker to pick the job up after a backlog; the link is discarded once read. */
const DOWNLOAD_LINK_SECONDS = 24 * 60 * 60;

type AnalysisRow = Pick<
  Tables<'server_log_analyses'>,
  | 'id'
  | 'file_name'
  | 'file_path'
  | 'file_bytes'
  | 'file_removed'
  | 'status'
  | 'failure_reason'
  | 'period_start'
  | 'period_end'
  | 'total_lines'
  | 'parsed_lines'
  | 'summary'
  | 'created_at'
  | 'finished_at'
>;

const statusSchema = z.enum(LOG_ANALYSIS_STATUSES);

/**
 * Server log analyses: uploading a log to the client's private folder, queuing it for the worker,
 * reading the results, and deleting the raw file (it holds visitors' addresses) once it's analysed.
 */
export class ServerLogRepository extends SupabaseRepository {
  async analyses(clientId: string): Promise<LogAnalysis[]> {
    const rows = await this.required(
      'List server log analyses',
      this.supabase.from('server_log_analyses').select(COLUMNS).eq('client_id', clientId).order('created_at', { ascending: false }).limit(HISTORY_LIMIT),
    );
    return rows.map(ServerLogRepository.toAnalysis);
  }

  /** Uploads the file, makes the worker a one-day download link and queues the analysis. */
  async upload(clientId: string, file: File): Promise<string> {
    const path = `${clientId}/${crypto.randomUUID()}/${safeFileName(file.name)}`;
    const storage = this.supabase.storage.from(BUCKET);
    const uploaded = await storage.upload(path, file, { contentType: contentTypeOf(file.name), upsert: false });
    if (uploaded.error) throw this.storageFailure('Upload server log', uploaded.error);
    try {
      const link = await storage.createSignedUrl(path, DOWNLOAD_LINK_SECONDS);
      if (link.error) throw this.storageFailure('Create server log download link', link.error);
      return await this.required(
        'Queue server log analysis',
        this.supabase.rpc('queue_log_analysis', {
          p_client_id: clientId,
          p_file_path: path,
          p_file_name: file.name.slice(0, 200),
          p_file_bytes: file.size,
          p_source_url: link.data.signedUrl,
        }),
      );
    } catch (error) {
      await storage.remove([path]);
      throw error;
    }
  }

  async remove(analysis: LogAnalysis): Promise<void> {
    if (!analysis.fileRemoved) await this.removeFile(analysis.filePath);
    await this.execute('Delete server log analysis', this.supabase.from('server_log_analyses').delete().eq('id', analysis.id));
  }

  /** Deletes the raw files of finished analyses and records that they're gone. */
  async removeFinishedFiles(analyses: readonly LogAnalysis[]): Promise<number> {
    const finished = analyses.filter((analysis) => !analysis.fileRemoved && (analysis.status === 'completed' || analysis.status === 'failed'));
    for (const analysis of finished) {
      await this.removeFile(analysis.filePath);
      await this.execute('Record server log file removed', this.supabase.rpc('mark_log_file_removed', { p_analysis_id: analysis.id }));
    }
    return finished.length;
  }

  private async removeFile(path: string): Promise<void> {
    const { error } = await this.supabase.storage.from(BUCKET).remove([path]);
    if (error) throw this.storageFailure('Delete server log file', error);
  }

  private storageFailure(operation: string, error: { message: string; statusCode?: string }): DataAccessError {
    const failure = new DataAccessError(operation, error.message, error.statusCode);
    clientLogger.error(failure.message, failure, { operation });
    return failure;
  }

  private static toAnalysis(row: AnalysisRow): LogAnalysis {
    const summary = row.summary === null ? null : logSummarySchema.safeParse(row.summary);
    return {
      id: row.id,
      fileName: row.file_name,
      filePath: row.file_path,
      fileBytes: row.file_bytes,
      fileRemoved: row.file_removed,
      status: statusSchema.parse(row.status),
      failureReason: row.failure_reason,
      periodStart: row.period_start,
      periodEnd: row.period_end,
      totalLines: row.total_lines,
      parsedLines: row.parsed_lines,
      summary: summary?.success ? summary.data : null,
      createdAt: row.created_at,
      finishedAt: row.finished_at,
    };
  }
}

/** Keeps letters, digits, dots, dashes and underscores: storage keys can't hold everything a file name can. */
function safeFileName(name: string): string {
  return (
    name
      .replace(/[^\w.-]+/g, '-')
      .replace(/^-+|-+$/g, '')
      .slice(0, 120) || 'server.log'
  );
}

function contentTypeOf(name: string): string {
  return name.toLowerCase().endsWith('.gz') ? 'application/gzip' : 'text/plain';
}
