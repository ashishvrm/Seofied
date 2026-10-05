import { z } from 'zod';
import { clientDataset } from './DatasetDefinition';
import { isoDateSchema } from './datasetSchemas';

const searchFootprintSchema = z.object({
  visibility: z.number(),
  visibilityChange: z.number(),
  pageOneKeywords: z.number().int(),
  aiAnswerShare: z.number(),
  linkingSites: z.number().int(),
  monthlyVisits: z.number().int(),
  indexedPages: z.number().int(),
});

export type SearchFootprint = z.infer<typeof searchFootprintSchema>;

const competitorSchema = searchFootprintSchema.extend({
  domain: z.string(),
  latestMove: z.string(),
  /** Scores out of 100 on the same areas as the client's strengths (overview.strengths axes). */
  strengths: z.array(z.number()),
});

export type Competitor = z.infer<typeof competitorSchema>;

/** The client's search footprint next to each tracked competitor's. */
export const competitorLandscapeDataset = clientDataset(
  'competitors.landscape',
  z.object({ client: searchFootprintSchema, competitors: z.array(competitorSchema) }),
  'Rank tracking and backlink index',
);

/** Notable recent changes on competitor sites (launches, price moves, new links). */
export const competitorMovesDataset = clientDataset(
  'competitors.moves',
  z.object({ items: z.array(z.object({ date: isoDateSchema, domain: z.string(), description: z.string() })) }),
  'competitor monitoring',
);
