import { z } from 'zod';
import { serpFeatureEntrySchema } from '../rankings/serpFeatures';
import { clientDataset } from './DatasetDefinition';
import { appScreenSchema, chartEventSchema } from './datasetSchemas';

const moverSchema = z.object({ keyword: z.string(), from: z.number().int().positive(), to: z.number().int().positive(), reason: z.string() });

/** The rank tracker's headline view: page-one trend, position bands and the biggest movers. */
export const rankingOverviewDataset = clientDataset(
  'rankings.overview',
  z.object({
    trackedKeywords: z.number().int().nonnegative(),
    location: z.string(),
    checkCadence: z.string(),
    pageOneGain: z.number().int(),
    movedUp: z.number().int().nonnegative(),
    movedDown: z.number().int().nonnegative(),
    narrative: z.string(),
    bands: z.array(z.object({ label: z.string(), count: z.number().int().nonnegative() })),
    weeks: z.array(z.string()),
    pageOneWeekly: z.array(z.number()),
    pageTwoWeekly: z.array(z.number()),
    events: z.array(chartEventSchema),
    trendHeadline: z.string(),
    trendNote: z.string(),
    alert: z
      .object({ text: z.string(), actionLabel: z.string(), targetScreen: appScreenSchema, targetQuery: z.record(z.string(), z.string()).optional() })
      .optional(),
    movers: z.object({ up: z.array(moverSchema), down: z.array(moverSchema) }),
  }),
  'rank tracking',
);

const rankedKeywordSchema = z.object({
  keyword: z.string(),
  position: z.number().int().positive(),
  /** Places gained over 90 days (positive is better). */
  change: z.number().int(),
  bestPosition: z.number().int().positive(),
  rankingUrl: z.string(),
  monthlyVolume: z.number().int().nonnegative(),
  tag: z.string(),
  weeklyPositions: z.array(z.number()),
  bestCompetitorWeekly: z.array(z.number()),
  /** 0–100: how hard page one is, from the rank data provider; null when it doesn't report it. */
  difficulty: z.number().min(0).max(100).nullable().default(null),
  /** Features on the results page, and which the client appears in. */
  serpFeatures: z.array(serpFeatureEntrySchema).default([]),
});

export type RankedKeyword = z.infer<typeof rankedKeywordSchema>;

/** Current position and 13-week history for the client's headline keywords. */
export const rankingKeywordsDataset = clientDataset(
  'rankings.keywords',
  z.object({ weeks: z.array(z.string()), items: z.array(rankedKeywordSchema) }),
  'rank tracking',
);

export const CHANGE_PERIODS = ['7d', '30d', '90d'] as const;
export type ChangePeriod = (typeof CHANGE_PERIODS)[number];

const changeSummarySchema = z.object({
  movedUp: z.number().int().nonnegative(),
  movedDown: z.number().int().nonnegative(),
  reachedPageOne: z.number().int().nonnegative(),
  fellOffPageOne: z.number().int().nonnegative(),
  monthlyVisitsImpact: z.number(),
});

const rankingChangeSchema = z.object({
  keyword: z.string(),
  /** null: wasn't ranking before (a new ranking). */
  from: z.number().int().positive().nullable(),
  /** null: no longer ranks (a lost ranking). */
  to: z.number().int().positive().nullable(),
  monthlyVolume: z.number().int().nonnegative(),
  topic: z.string(),
  cause: z.string(),
  page: z.string(),
});

export type RankingChange = z.infer<typeof rankingChangeSchema>;

/** Gains and losses: totals per period, by topic, week by week and the biggest individual moves. */
export const rankingChangesDataset = clientDataset(
  'rankings.changes',
  z.object({
    periods: z.object({ '7d': changeSummarySchema, '30d': changeSummarySchema, '90d': changeSummarySchema }),
    topics: z.array(z.object({ name: z.string(), gained: z.number().int().nonnegative(), lost: z.number().int().nonnegative() })),
    topicsHeadline: z.string(),
    weeks: z.array(z.string()),
    weeklyGained: z.array(z.number()),
    weeklyLost: z.array(z.number()),
    weeklyHeadline: z.string(),
    weeklyNote: z.string(),
    events: z.array(chartEventSchema),
    items: z.array(rankingChangeSchema),
  }),
  'rank tracking',
);

export const SEARCH_CONSOLE_DEVICES = ['desktop', 'mobile', 'tablet'] as const;
export type SearchConsoleDevice = (typeof SEARCH_CONSOLE_DEVICES)[number];

/**
 * Google's own daily average position for each tracked keyword, per device, from Search Console
 * (the last 90 days of final data). Free and exact for what Google showed this site — but an
 * average over everyone who searched, not one location's ranking.
 */
export const searchConsoleKeywordHistoryDataset = clientDataset(
  'rankings.searchConsoleHistory',
  z.object({
    dates: z.array(z.string()),
    keywords: z.array(
      z.object({
        keyword: z.string(),
        device: z.enum(SEARCH_CONSOLE_DEVICES),
        /** One per date; null on days the site wasn't shown for the keyword. */
        positions: z.array(z.number().nonnegative().nullable()),
        clicks: z.array(z.number().nonnegative()),
        impressions: z.array(z.number().nonnegative()),
      }),
    ),
  }),
  'Google Search Console',
);

export type SearchConsoleKeywordHistory = z.infer<typeof searchConsoleKeywordHistoryDataset.schema>;
