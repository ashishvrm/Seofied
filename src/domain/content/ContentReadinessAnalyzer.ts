/** The parts of a draft the readiness checks look at (extracted from its HTML). */
export type DraftDocument = {
  /** The H1 text. */
  title: string;
  /** Paragraph texts in order. */
  paragraphs: string[];
  /** Every heading's text (H1–H3). */
  headings: string[];
  /** All visible text. */
  text: string;
  /** Number of links. */
  linkCount: number;
  /** List items that follow a "Sources"/"References" heading. */
  sourceItems: number;
};

export type ReadinessCheck = { label: string; passed: boolean };

export type ReadinessDimension = { name: string; score: number; advice: string };

export type ReadinessReport = {
  score: number;
  wordCount: number;
  checks: ReadinessCheck[];
  dimensions: ReadinessDimension[];
};

const STOP_WORDS = new Set(['the', 'and', 'for', 'with', 'how', 'what', 'near', 'from', 'your', 'that', 'this', 'are', 'can']);
const OPENING_WORDS = 60;
const MIN_TERM_COVERAGE = 0.5;
const WORDS_PER_SENTENCE_TARGET = 18;

/** Scores how ready a draft is to publish, from its own text — the score updates as people write. */
export class ContentReadinessAnalyzer {
  private readonly keywordTerms: string[];

  constructor(
    targetKeyword: string,
    private readonly targetWordCount: number,
  ) {
    this.keywordTerms = targetKeyword
      .toLowerCase()
      .split(/[^a-z0-9]+/)
      .filter((term) => term.length > 2 && !STOP_WORDS.has(term));
  }

  analyze(document: DraftDocument): ReadinessReport {
    const words = this.words(document.text);
    const opening = words.slice(0, OPENING_WORDS).join(' ');
    const firstParagraph = document.paragraphs[0] ?? '';
    const hasFaq = document.headings.some((heading) => /faq|question/i.test(heading)) && (document.text.match(/\?/g)?.length ?? 0) >= 2;
    const hasReviewer = /reviewed by/i.test(document.text) && /(19|20)\d{2}/.test(document.text);
    const hasSources = document.sourceItems >= 3;

    const checks: ReadinessCheck[] = [
      { label: 'Answers the question in the first 60 words', passed: this.covers(opening) },
      { label: 'Keyword in title and opening paragraph', passed: this.covers(document.title) && this.covers(firstParagraph) },
      { label: 'Named expert reviewer and review date', passed: hasReviewer },
      { label: 'FAQ block with clear questions', passed: hasFaq },
      { label: 'Cites 3+ trustworthy sources', passed: hasSources },
      { label: 'Links to 3+ related pages', passed: document.linkCount >= 3 },
    ];
    const passedShare = checks.filter((check) => check.passed).length / checks.length;
    const lengthShare = Math.min(1, words.length / this.targetWordCount);
    const score = words.length === 0 ? 0 : Math.min(99, Math.round(passedShare * 70 + lengthShare * 29));

    return { score, wordCount: words.length, checks, dimensions: this.dimensions(document, words, checks, lengthShare) };
  }

  private dimensions(document: DraftDocument, words: string[], checks: ReadinessCheck[], lengthShare: number): ReadinessDimension[] {
    const passed = (index: number) => (checks[index].passed ? 1 : 0);
    const sentences = Math.max(1, document.text.split(/[.!?]+\s/).filter((sentence) => sentence.trim()).length);
    const wordsPerSentence = words.length / sentences;
    const readability = Math.max(30, Math.round(100 - Math.max(0, wordsPerSentence - WORDS_PER_SENTENCE_TARGET) * 4));
    const statistics = document.text.match(/\$?\d[\d,.]*%?/g)?.length ?? 0;
    return [
      {
        name: 'Search fit',
        score: Math.round(40 + passed(0) * 20 + passed(1) * 20 + lengthShare * 20),
        advice: 'Use the keyword early and cover the topic in depth.',
      },
      { name: 'Answer-ready', score: Math.round(35 + passed(0) * 30 + passed(3) * 35), advice: 'Add a short FAQ — AI assistants quote Q&A blocks directly.' },
      {
        name: 'Readability',
        score: readability,
        advice: `About ${Math.round(wordsPerSentence)} words per sentence; under ${WORDS_PER_SENTENCE_TARGET} reads easily.`,
      },
      { name: 'Originality', score: Math.min(95, 45 + statistics * 8), advice: 'Add first-party numbers, like your average copay or wait time.' },
      { name: 'Trust', score: Math.round(35 + passed(2) * 30 + passed(4) * 35), advice: 'Name an expert reviewer and cite sources.' },
    ];
  }

  private covers(text: string): boolean {
    if (!this.keywordTerms.length) return text.trim().length > 0;
    const lower = text.toLowerCase();
    const found = this.keywordTerms.filter((term) => lower.includes(term)).length;
    return found / this.keywordTerms.length >= MIN_TERM_COVERAGE;
  }

  private words(text: string): string[] {
    return text.split(/\s+/).filter(Boolean);
  }
}
