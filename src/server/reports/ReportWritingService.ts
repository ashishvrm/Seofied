import 'server-only';
import type { ReportData } from '@/domain/reports/reportData';
import type { HeadlineKpi } from '@/domain/datasets/datasetSchemas';
import { reportSummarySchema, type ReportSummary } from '@/domain/reports/reportSummary';
import type { ReportWritingStyle } from '@/domain/reports/reportWidgets';
import { parseAiJson } from '@/server/ai/parseAiJson';
import type { AiTextGenerator } from '@/server/ai/AiTextGenerator';
import type { WritingClient } from '@/server/content/ArticleResearchService';

const STYLE_GUIDE: Record<ReportWritingStyle, string> = {
  concise: 'Write 2 short paragraphs (under 120 words in total).',
  executive: 'Write for a busy executive: 3 short paragraphs (about 180 words) — the headline result, why it happened, and what it means for the business.',
  detailed: 'Write 4–5 paragraphs (about 350 words) that walk through each area with the numbers and what drove them.',
};

/** Writes a report's summary and next-period plan from the report's own numbers. */
export class ReportWritingService {
  constructor(private readonly generator: AiTextGenerator) {}

  async writeSummary(client: WritingClient, style: ReportWritingStyle, data: ReportData): Promise<ReportSummary> {
    const generation = await this.generator.generate({
      systemInstruction: [
        `You write client-facing SEO performance reports for ${client.name}, a ${client.industry} business.`,
        'Use only the numbers provided. Never invent figures, causes you were not given, or promises about rankings.',
        'Plain, confident language; no jargon without a short explanation; no markdown.',
        'Reply with JSON only: {"summary": string (paragraphs separated by a blank line), "nextSteps": string[] (3–5 concrete actions for next period)}.',
      ].join('\n'),
      messages: [{ role: 'user', text: [`Period: ${data.periodLabel}.`, STYLE_GUIDE[style], 'Report data:', JSON.stringify(factsFrom(data))].join('\n') }],
      responseFormat: 'json',
      temperature: 0.4,
      maxOutputTokens: 2_000,
    });
    return parseAiJson(generation.text, reportSummarySchema, 'a summary');
  }
}

/** The numbers worth writing about, without chart series the model doesn't need. */
function factsFrom(data: ReportData) {
  const lastOf = (values: readonly number[]) => values.at(-1);
  return {
    headlineNumbers: data.kpis?.map(describeKpi),
    visibility: data.visibility?.series.map((series) => ({ name: series.name, start: series.values[0], end: lastOf(series.values) })),
    rankings: data.rankings && {
      movedUp: data.rankings.movedUp,
      movedDown: data.rankings.movedDown,
      pageOneGain: data.rankings.pageOneGain,
      topMovers: data.rankings.topMovers,
    },
    aiAnswers: data.aiAnswers && { shareOfVoice: data.aiAnswers.shareOfVoice, change: data.aiAnswers.change },
    businessProfile: data.businessProfile?.kpis.map(describeKpi),
    reviews: data.reviews && { averageRating: data.reviews.averageRating, reviewCount: data.reviews.reviewCount },
    citations: data.citations,
    localGrid: data.localGrid?.rows,
    links: data.links?.kpis.map(describeKpi),
    content: data.content?.items,
    siteHealth: data.siteHealth && { score: data.siteHealth.score },
    funnels: data.funnels?.map((funnel) => ({
      name: funnel.name,
      overallConversion: funnel.overallConversion,
      stages: funnel.stages.map((stage) => ({
        name: stage.name,
        value: stage.value,
        conversionFromPrevious: stage.conversionFromPrevious,
        change: stage.change,
      })),
    })),
    searchIntent: data.searchIntent,
    ads: data.ads,
    workCompleted: data.tasks?.completed,
  };
}

/** A headline number as the AI reads it, with its change spelled out ("+12%", "no earlier period"). */
function describeKpi(kpi: HeadlineKpi) {
  const change = kpi.change === null ? 'no earlier period to compare' : `${kpi.change > 0 ? '+' : ''}${kpi.change}${kpi.changeSuffix}`;
  return { label: kpi.label, value: kpi.value, change, ...(kpi.lowerIsBetter ? { note: 'lower is better' } : {}) };
}
