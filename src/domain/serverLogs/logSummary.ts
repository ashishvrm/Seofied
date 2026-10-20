import { z } from 'zod';
import { CRAWLER_GROUPS } from './crawlers';
import { LOG_FORMATS } from './LogLineParser';

const statusBuckets = z.object({ success: z.number(), redirect: z.number(), clientError: z.number(), serverError: z.number() });

const crawlerStats = z.object({
  key: z.string(),
  label: z.string(),
  group: z.enum(CRAWLER_GROUPS),
  /** Requests that really came from the crawler (or that can't be checked). */
  hits: z.number(),
  verifiedHits: z.number(),
  /** Requests whose address failed the DNS check: someone else using the crawler's name. */
  fakeHits: z.number(),
  uniquePaths: z.number(),
  statuses: statusBuckets,
  firstSeen: z.string().nullable(),
  lastSeen: z.string().nullable(),
  /** True when the operator publishes a way to verify its addresses. */
  canVerify: z.boolean(),
});

const crawledPath = z.object({ path: z.string(), hits: z.number(), status: z.number(), lastSeen: z.string().nullable() });

/** What one log file says about crawlers. Aggregates only: no addresses, no query strings. */
export const logSummarySchema = z.object({
  version: z.literal(1),
  formats: z.partialRecord(z.enum(LOG_FORMATS), z.number()),
  totals: z.object({
    requests: z.number(),
    humans: z.number(),
    otherBots: z.number(),
    crawlers: z.number(),
    impostors: z.number(),
  }),
  crawlers: z.array(crawlerStats),
  googlebot: z.object({
    smartphoneHits: z.number(),
    desktopHits: z.number(),
    daily: z.array(z.object({ date: z.string(), hits: z.number(), errors: z.number(), redirects: z.number() })),
    /** Where Googlebot's requests went that didn't help indexing. */
    budget: z.object({ total: z.number(), parameterUrls: z.number(), redirects: z.number(), errors: z.number(), assets: z.number() }),
    sections: z.array(z.object({ section: z.string(), hits: z.number(), paths: z.number() })),
    /** The most-requested paths, most first (capped; see pathsTruncated). */
    paths: z.array(crawledPath),
    pathsTruncated: z.boolean(),
    errorPaths: z.array(crawledPath),
  }),
  ai: z.object({
    paths: z.array(z.object({ path: z.string(), hits: z.number(), crawlers: z.array(z.string()) })),
  }),
});

export type LogSummary = z.infer<typeof logSummarySchema>;
export type CrawlerStats = z.infer<typeof crawlerStats>;
export type CrawledPath = z.infer<typeof crawledPath>;
export type StatusBuckets = z.infer<typeof statusBuckets>;

export const LOG_ANALYSIS_STATUSES = ['queued', 'running', 'completed', 'failed'] as const;
export type LogAnalysisStatus = (typeof LOG_ANALYSIS_STATUSES)[number];

export type LogAnalysis = {
  id: string;
  fileName: string;
  filePath: string;
  fileBytes: number;
  fileRemoved: boolean;
  status: LogAnalysisStatus;
  failureReason: string;
  periodStart: string | null;
  periodEnd: string | null;
  totalLines: number;
  parsedLines: number;
  summary: LogSummary | null;
  createdAt: string;
  finishedAt: string | null;
};

export const LOG_ANALYSIS_STATUS_INFO: Record<LogAnalysisStatus, { label: string; tone: 'neutral' | 'info' | 'success' | 'danger' }> = {
  queued: { label: 'Waiting', tone: 'neutral' },
  running: { label: 'Analysing', tone: 'info' },
  completed: { label: 'Done', tone: 'success' },
  failed: { label: 'Failed', tone: 'danger' },
};

/** The largest file accepted (the storage bucket's limit). */
export const MAX_LOG_FILE_BYTES = 50 * 1024 * 1024;
export const ACCEPTED_LOG_EXTENSIONS = ['.log', '.txt', '.gz', '.json', '.jsonl', '.ndjson'] as const;

export function isAcceptedLogFileName(name: string): boolean {
  const lower = name.toLowerCase();
  return ACCEPTED_LOG_EXTENSIONS.some((extension) => lower.endsWith(extension)) || /\.log\.\d+$/.test(lower) || /access[._-]?log/.test(lower);
}

export function bucketOf(status: number): keyof StatusBuckets {
  if (status >= 500) return 'serverError';
  if (status >= 400) return 'clientError';
  if (status >= 300) return 'redirect';
  return 'success';
}
