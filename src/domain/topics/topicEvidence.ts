import { parseCompactNumber } from '@/lib/format/formatters';

const STOP_WORDS = new Set([
  'the',
  'and',
  'for',
  'with',
  'how',
  'what',
  'near',
  'from',
  'your',
  'that',
  'this',
  'are',
  'can',
  'best',
  'top',
  'you',
  'does',
  'is',
  'to',
  'of',
  'in',
  'a',
  'an',
  'me',
  'my',
  'vs',
]);
const MATCH_SHARE = 0.6;
const MAX_ITEMS = 6;

export type EvidenceQuery = { query: string; clicks: number; impressions: number };
export type EvidenceRanking = { keyword: string; position: number; monthlyVolume: number; url: string };
export type EvidenceContent = { title: string; stage: string; slug: string };

/** What the client's own data already says about a topic: search queries, rankings and content. */
export type TopicEvidence = { queries: EvidenceQuery[]; rankings: EvidenceRanking[]; content: EvidenceContent[] };

export type EvidenceSources = {
  queryRows: readonly { label: string; values: readonly string[] }[];
  rankings: readonly { keyword: string; position: number; monthlyVolume: number; rankingUrl: string }[];
  content: readonly { title: string; targetKeyword: string; stage: string; slug: string }[];
};

const STEM_LENGTH = 5;

function terms(text: string): string[] {
  return text
    .toLowerCase()
    .split(/[^a-z0-9]+/)
    .filter((term) => term.length > 1 && !STOP_WORDS.has(term));
}

/** A crude stem: the first five letters, or the whole word when it's shorter ("therapist" and "therapy" share "thera"). */
const stemOf = (term: string) => term.slice(0, STEM_LENGTH);

/** True when most of the topic's meaningful words appear in the text, compared by stem. Short words must match whole, so "on" never matches "online". */
export function matchesTopic(topicKeyword: string, text: string): boolean {
  const wanted = terms(topicKeyword);
  if (!wanted.length) return false;
  const found = new Set(terms(text).map(stemOf));
  const hits = wanted.filter((term) => found.has(stemOf(term)));
  return hits.length / wanted.length >= MATCH_SHARE;
}

export function topicEvidence(keyword: string, sources: EvidenceSources): TopicEvidence {
  return {
    queries: sources.queryRows
      .filter((row) => matchesTopic(keyword, row.label))
      .map((row) => ({ query: row.label, clicks: parseCompactNumber(row.values[0] ?? '0') ?? 0, impressions: parseCompactNumber(row.values[1] ?? '0') ?? 0 }))
      .sort((first, second) => second.clicks - first.clicks)
      .slice(0, MAX_ITEMS),
    rankings: sources.rankings
      .filter((ranking) => matchesTopic(keyword, ranking.keyword))
      .map((ranking) => ({ keyword: ranking.keyword, position: ranking.position, monthlyVolume: ranking.monthlyVolume, url: ranking.rankingUrl }))
      .sort((first, second) => first.position - second.position)
      .slice(0, MAX_ITEMS),
    content: sources.content
      .filter((item) => matchesTopic(keyword, `${item.title} ${item.targetKeyword}`))
      .map((item) => ({ title: item.title, stage: item.stage, slug: item.slug }))
      .slice(0, MAX_ITEMS),
  };
}
