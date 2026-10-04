import { z } from 'zod';
import { clientDataset } from './DatasetDefinition';

/** Weekly search visibility (%) for the last ~90 days, newest last. Drives portfolio sparklines. */
export const visibilityRecentTrendDataset = clientDataset(
  'visibility.recentTrend',
  z.object({ weeklyVisibility: z.array(z.number()).min(2) }),
  'Rank tracking',
);
