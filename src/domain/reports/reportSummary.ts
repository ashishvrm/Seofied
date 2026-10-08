import { z } from 'zod';
import { reportDataSchema } from './reportData';

export const REPORT_WRITING_STYLES = ['concise', 'detailed', 'executive'] as const;

export const reportSummaryRequestSchema = z.object({ style: z.enum(REPORT_WRITING_STYLES), data: reportDataSchema });

export const reportSummarySchema = z.object({
  summary: z.string().trim().min(40).max(3000),
  nextSteps: z
    .array(z.string().trim().min(5).max(300))
    .min(1)
    .transform((steps) => steps.slice(0, 5)),
});

export type ReportSummary = z.infer<typeof reportSummarySchema>;
