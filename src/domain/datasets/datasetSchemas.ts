import { z } from 'zod';
import { SCREENS, type AppScreen } from '../navigation/screens';

/** Building blocks shared by dataset schemas. */

export const isoDateSchema = z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Expected a YYYY-MM-DD date');

export const appScreenSchema = z.enum(SCREENS.map((screen) => screen.id) as [AppScreen, ...AppScreen[]]);

/** A metric with its change over the reporting period. */
export const metricSchema = z.object({
  value: z.number(),
  change: z.number(),
});

/** How a number should be displayed. */
export const valueFormatSchema = z.enum(['percent', 'compact', 'count', 'decimal', 'currency']);

export type ValueFormatKind = z.infer<typeof valueFormatSchema>;

/** A chart event marker ("Sep 21 release"). */
export const chartEventSchema = z.object({ index: z.number().int().nonnegative(), label: z.string() });

/** A headline number with its change, a short note and a sparkline trend (KpiTile). */
export const headlineKpiSchema = z.object({
  key: z.string(),
  label: z.string(),
  value: z.number(),
  format: valueFormatSchema,
  change: z.number(),
  changeSuffix: z.string(),
  note: z.string(),
  explanation: z.string(),
  trend: z.array(z.number()).min(2),
});

export type HeadlineKpi = z.infer<typeof headlineKpiSchema>;
