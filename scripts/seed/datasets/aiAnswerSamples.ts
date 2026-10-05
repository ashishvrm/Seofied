import {
  aiReadinessDataset,
  aiSourcesDataset,
  aiVisibilityDataset,
  type AnswerSentiment,
  type CrawlerAccess,
} from '../../../src/domain/datasets/aiAnswerDatasets';
import { DEMO_CLIENT_DATA } from '../prototype/prototypeSampleData';
import type { DatasetSample } from './AnalyticsDatasetSeed';
import { weekLabelsEndingToday } from './sampleSeries';

const MONTHS = ['Oct', 'Nov', 'Dec', 'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep'];
const CARE_SITE = 'care.halcyonhealth.com';

type PrototypeAnswer = { q: string; hits: number; pos: string; sent: string; lead: string; eng: string; a: string; m: string; b: string };
type PrototypePage = [path: string, score: number, hasAnswer: number, markup: string, sources: number, updated: string, fix: string];

/** Halcyon Health's AI-answer tracking, from the prototype's AI answers screen. */
export function aiAnswerSamples(): DatasetSample[] {
  const engines = DEMO_CLIENT_DATA.ENGINES as unknown as [string, number, number][];
  const answers = DEMO_CLIENT_DATA.PROMPTS as unknown as PrototypeAnswer[];
  const gaps = DEMO_CLIENT_DATA.GAPS as unknown as [string, string, string][];
  const crawlers = DEMO_CLIENT_DATA.BOTS as unknown as [string, string, string][];
  const pages = DEMO_CLIENT_DATA.AEO_PG as unknown as PrototypePage[];
  const sources = DEMO_CLIENT_DATA.AI_SRC as unknown as [string, string, number, string, string][];
  const gapKeywords = ['is online therapy covered by insurance', 'how to get adhd diagnosis as adult', 'halcyon health cost'];

  return [
    {
      definition: aiVisibilityDataset,
      value: {
        questionsTracked: 250,
        cadence: '6 assistants · asked daily',
        shareOfVoice: 22,
        change90d: 5,
        narrative: 'Up 5 points in 90 days. Carewell leads at 34% — mostly on insurance questions where you have no page.',
        shareByBrand: [
          { domain: 'halcyonhealth.com', share: 22, isClient: true },
          { domain: 'carewell.com', share: 34, isClient: false },
          { domain: 'mendly.com', share: 18, isClient: false },
          { domain: 'vitapath.org', share: 11, isClient: false },
          { domain: 'brightlinecare.com', share: 9, isClient: false },
          { domain: 'Others', share: 6, isClient: false },
        ],
        assistants: engines.map(([name, share, change]) => ({ name, share, change })),
        assistantComparison: {
          headline: 'Carewell leads on every assistant.',
          note: 'Your closest gap is Perplexity (31% vs 41%). It rewards sourced, dated facts — the insurance hub would help most here.',
          series: [
            { name: 'You', values: [26, 21, 31, 17, 14, 19] },
            { name: 'carewell.com', values: [38, 35, 41, 30, 24, 33] },
            { name: 'mendly.com', values: [20, 18, 22, 15, 12, 17] },
          ],
        },
        months: MONTHS,
        shareTrend: {
          headline: 'Up from 14% to 22% in a year.',
          series: [
            { name: 'You', values: [14, 15, 15, 16, 17, 17, 18, 19, 19, 20, 21, 22] },
            { name: 'carewell.com', values: [30, 30, 31, 31, 32, 32, 31, 32, 33, 33, 34, 34] },
            { name: 'mendly.com', values: [15, 15, 16, 16, 16, 17, 17, 17, 18, 18, 18, 18] },
          ],
        },
        sentiment: { mentions: 1740, positive: 62, neutral: 29, negative: 9 },
        answers: answers.map((answer) => ({
          question: answer.q,
          mentionedBy: answer.hits,
          placement: answer.pos,
          sentiment: answer.sent.toLowerCase() as AnswerSentiment,
          mostRecommended: answer.lead === 'You' ? 'halcyonhealth.com' : answer.lead,
          assistant: answer.eng,
          answerBefore: answer.a,
          mention: answer.m,
          answerAfter: answer.b,
        })),
        gaps: gaps.map(([topic, detail, action], index) => ({ topic, detail, action, targetKeyword: gapKeywords[index] })),
      },
    },
    {
      definition: aiReadinessDataset,
      value: {
        score: 64,
        leaderDomain: 'carewell.com',
        leaderScore: 77,
        headline: 'AI can read you — but rarely quotes you.',
        explanation:
          'Answer engine optimization (AEO): how easily ChatGPT, Gemini, Perplexity and AI Overviews can find, trust and quote your pages. It drives the share of voice on the Visibility tab.',
        drivers: {
          axes: ['Clear answers', 'Structured data', 'Entity clarity', 'Cited sources', 'Freshness', 'AI crawler access', 'Author trust'],
          series: [
            { name: 'You', values: [72, 48, 61, 40, 55, 71, 58] },
            { name: 'carewell.com', values: [80, 76, 70, 82, 74, 86, 79] },
          ],
        },
        crawlers: crawlers.map(([name, purpose, access]) => ({ name, purpose, access: access.toLowerCase() as CrawlerAccess })),
        hasLlmsTxt: false,
        markupCoverage: {
          headline: '63% of pages have no markup.',
          segments: [
            { label: 'Article', pages: 512 },
            { label: 'MedicalWebPage', pages: 388 },
            { label: 'FAQ', pages: 214 },
            { label: 'Organization', pages: 3 },
            { label: 'No markup', pages: 1912 },
          ],
        },
        weeks: weekLabelsEndingToday(13),
        weeklyScores: [52, 53, 53, 55, 56, 57, 58, 58, 60, 61, 62, 63, 64],
        leaderWeeklyScores: [70, 71, 71, 72, 72, 73, 73, 74, 74, 75, 76, 76, 77],
        pages: pages.map(([path, score, hasAnswer, markup, sources, updated, bestFix]) => ({
          path: path.replace('care.…', CARE_SITE),
          score,
          hasDirectAnswer: hasAnswer === 1,
          markup,
          sources,
          updated,
          bestFix,
        })),
      },
    },
    {
      definition: aiSourcesDataset,
      value: {
        headline: 'Reddit and Healthline shape most answers.',
        insight: 'Publishers and forums make up 61% of what AI cites. Being mentioned there matters as much as your own pages.',
        items: sources.map(([domain, kind, citations, present, action]) => ({ domain, kind, citations, clientPresent: present === 'Yes', action })),
        byKind: [
          { kind: 'Publishers', citations: 686 },
          { kind: 'Forums', citations: 412 },
          { kind: 'Competitors', citations: 301 },
          { kind: 'Government', citations: 214 },
          { kind: 'You', citations: 176 },
          { kind: 'Video', citations: 97 },
        ],
      },
    },
  ];
}
