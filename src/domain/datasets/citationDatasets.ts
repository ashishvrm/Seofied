import { z } from 'zod';
import { clientDataset } from './DatasetDefinition';

/** Monthly consistency score (all locations) before the current month, which is computed live. */
export const consistencyHistoryDataset = clientDataset(
  'citations.consistencyHistory',
  z
    .object({ months: z.array(z.string()), scores: z.array(z.number().int().min(0).max(100)) })
    .refine((history) => history.months.length === history.scores.length),
  'Monthly directory audits',
);
