import { z } from 'zod';
import { clientDataset } from './DatasetDefinition';

export const PAGE_STATUSES = ['healthy', 'declining', 'decaying', 'issue'] as const;

const pageSchema = z.object({
  /** "/therapy/anxiety", or host + path for pages on another of the client's sites. */
  path: z.string(),
  section: z.string(),
  monthlyVisits: z.number().nonnegative(),
  /** Visits change over 90 days, in percent. */
  change90d: z.number(),
  rankingKeywords: z.number().int().nonnegative(),
  topKeyword: z.string(),
  aiCitations: z.number().int().nonnegative(),
  status: z.enum(PAGE_STATUSES),
  /** Site health issue causing the problem, when status is "issue". */
  issueKey: z.string().optional(),
  weeklyVisits: z.array(z.number()),
  lastYearWeeklyVisits: z.array(z.number()),
});

export type PageSummary = z.infer<typeof pageSchema>;
export type PageStatus = PageSummary['status'];

/** The client's most-visited pages with their traffic trend and health. Also feeds internal-link suggestions. */
export const pageInventoryDataset = clientDataset(
  'pages.inventory',
  z.object({
    totalPages: z.number().int().nonnegative(),
    siteCount: z.number().int().nonnegative(),
    weeks: z.array(z.string()),
    items: z.array(pageSchema),
  }),
  'Google Analytics 4 and Search Console',
);
