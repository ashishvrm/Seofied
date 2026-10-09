/** The parts of a draft the readiness checks look at (extracted from its HTML). */
export type DraftDocument = {
  /** The H1 text. */
  title: string;
  /** Paragraph texts in order. */
  paragraphs: string[];
  /** Every heading's text (H1–H3). */
  headings: string[];
  /** H2 and H3 texts: the sections a reader scans. */
  subheadings: string[];
  /** All visible text. */
  text: string;
  /** Number of links. */
  linkCount: number;
  /** Bulleted and numbered lists. */
  listCount: number;
  /** Block quotes (testimonials, expert quotes). */
  quoteCount: number;
  /** List items that follow a "Sources"/"References" heading. */
  sourceItems: number;
};

export type ReadinessCheck = { label: string; passed: boolean };

export const READINESS_DIMENSIONS = ['searchFit', 'answerReady', 'readability', 'originality', 'trust'] as const;
export type ReadinessDimensionKey = (typeof READINESS_DIMENSIONS)[number];

/** One concrete observation about the draft: something it already does, or a gap to close. */
export type ReadinessFinding = {
  passed: boolean;
  text: string;
  /** Excerpts from the draft that show the gap (the longest sentences). */
  examples?: string[];
};

export type ReadinessDimension = {
  key: ReadinessDimensionKey;
  name: string;
  score: number;
  /** One line on the biggest improvement left. */
  advice: string;
  findings: ReadinessFinding[];
};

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
const LONG_SENTENCE_WORDS = 28;
const LONG_PARAGRAPH_WORDS = 120;
const MAX_KEYWORD_DENSITY = 0.03;
const PLACEHOLDER_PATTERN = /\[[^\]\n]{2,80}\]/g;
const STATISTIC_PATTERN = /\$?\d[\d,.]*\s?%?/g;
const FIRST_PARTY_PATTERN = /\b(we|our|our team|in our experience|our clinicians|our clients)\b/gi;

export const READINESS_DIMENSION_NAMES: Record<ReadinessDimensionKey, string> = {
  searchFit: 'Search fit',
  answerReady: 'Answer-ready',
  readability: 'Readability',
  originality: 'Originality',
  trust: 'Trust',
};

/** Measurements of a draft shared by every check, computed once. */
class DraftFacts {
  readonly words: string[];
  readonly sentences: string[];
  readonly opening: string;
  readonly firstParagraph: string;

  constructor(
    readonly document: DraftDocument,
    private readonly keywordTerms: readonly string[],
  ) {
    this.words = document.text.split(/\s+/).filter(Boolean);
    this.sentences = document.text.split(/(?<=[.!?])\s+/).filter((sentence) => sentence.trim().split(/\s+/).length > 2);
    this.opening = this.words.slice(0, OPENING_WORDS).join(' ');
    this.firstParagraph = document.paragraphs[0] ?? '';
  }

  /** True when at least half the keyword's meaningful words appear in the text. */
  covers(text: string): boolean {
    if (!this.keywordTerms.length) return text.trim().length > 0;
    const lower = text.toLowerCase();
    const found = this.keywordTerms.filter((term) => lower.includes(term)).length;
    return found / this.keywordTerms.length >= MIN_TERM_COVERAGE;
  }

  get missingKeywordTerms(): string[] {
    const lower = this.document.text.toLowerCase();
    return this.keywordTerms.filter((term) => !lower.includes(term));
  }

  /** How often the keyword's main term appears, per word of text. */
  get keywordDensity(): { mentions: number; density: number } {
    const anchor = this.keywordTerms[0];
    if (!anchor || !this.words.length) return { mentions: 0, density: 0 };
    const mentions = this.words.filter((word) => word.toLowerCase().includes(anchor)).length;
    return { mentions, density: mentions / this.words.length };
  }

  get wordsPerSentence(): number {
    return this.words.length / Math.max(1, this.sentences.length);
  }

  get longSentences(): string[] {
    return this.sentences.filter((sentence) => sentence.split(/\s+/).length > LONG_SENTENCE_WORDS);
  }

  get longParagraphCount(): number {
    return this.document.paragraphs.filter((paragraph) => paragraph.split(/\s+/).length > LONG_PARAGRAPH_WORDS).length;
  }

  get questionSubheadings(): number {
    return this.document.subheadings.filter((heading) => heading.trim().endsWith('?')).length;
  }

  get hasFaq(): boolean {
    return this.document.headings.some((heading) => /faq|question/i.test(heading)) && (this.document.text.match(/\?/g)?.length ?? 0) >= 2;
  }

  get hasReviewer(): boolean {
    return /reviewed by/i.test(this.document.text) && /(19|20)\d{2}/.test(this.document.text);
  }

  get statisticCount(): number {
    return this.document.text.match(STATISTIC_PATTERN)?.filter((match) => /\d/.test(match)).length ?? 0;
  }

  get firstPartyMentions(): number {
    return this.document.text.match(FIRST_PARTY_PATTERN)?.length ?? 0;
  }

  get placeholderCount(): number {
    return this.document.text.match(PLACEHOLDER_PATTERN)?.length ?? 0;
  }
}

/** Scores how ready a draft is to publish, from its own text — the score updates as people write. */
export class ContentReadinessAnalyzer {
  private readonly keywordTerms: string[];

  constructor(
    private readonly targetKeyword: string,
    private readonly targetWordCount: number,
  ) {
    this.keywordTerms = targetKeyword
      .toLowerCase()
      .split(/[^a-z0-9]+/)
      .filter((term) => term.length > 2 && !STOP_WORDS.has(term));
  }

  analyze(document: DraftDocument): ReadinessReport {
    const facts = new DraftFacts(document, this.keywordTerms);
    const checks: ReadinessCheck[] = [
      { label: 'Answers the question in the first 60 words', passed: facts.covers(facts.opening) },
      { label: 'Keyword in title and opening paragraph', passed: facts.covers(document.title) && facts.covers(facts.firstParagraph) },
      { label: 'Named expert reviewer and review date', passed: facts.hasReviewer },
      { label: 'FAQ block with clear questions', passed: facts.hasFaq },
      { label: 'Cites 3+ trustworthy sources', passed: document.sourceItems >= 3 },
      { label: 'Links to 3+ related pages', passed: document.linkCount >= 3 },
    ];
    const passedShare = checks.filter((check) => check.passed).length / checks.length;
    const lengthShare = Math.min(1, facts.words.length / this.targetWordCount);
    const score = facts.words.length === 0 ? 0 : Math.min(99, Math.round(passedShare * 70 + lengthShare * 29));

    return {
      score,
      wordCount: facts.words.length,
      checks,
      dimensions: [this.searchFit(facts, lengthShare), this.answerReady(facts), this.readability(facts), this.originality(facts), this.trust(facts)],
    };
  }

  private searchFit(facts: DraftFacts, lengthShare: number): ReadinessDimension {
    const { mentions, density } = facts.keywordDensity;
    const missingTerms = facts.missingKeywordTerms;
    const findings: ReadinessFinding[] = [
      {
        passed: facts.covers(facts.document.title),
        text: facts.covers(facts.document.title) ? 'The title uses the keyword.' : `Put “${this.targetKeyword}” in the title.`,
      },
      {
        passed: facts.covers(facts.opening),
        text: facts.covers(facts.opening) ? 'The keyword appears in the first 60 words.' : 'Use the keyword in the first 60 words.',
      },
      {
        passed: facts.document.subheadings.some((heading) => facts.covers(heading)),
        text: facts.document.subheadings.some((heading) => facts.covers(heading))
          ? 'At least one subheading uses the keyword.'
          : 'Work the keyword (or a close variant) into one H2.',
      },
      {
        passed: missingTerms.length === 0,
        text: missingTerms.length === 0 ? 'Every word of the keyword is covered.' : `Not mentioned yet: ${missingTerms.join(', ')}.`,
      },
      {
        passed: density <= MAX_KEYWORD_DENSITY && mentions >= 2,
        text:
          density > MAX_KEYWORD_DENSITY
            ? `The keyword appears ${mentions} times — it reads as repetitive; use variants instead.`
            : mentions < 2
              ? 'Mention the keyword at least twice, naturally.'
              : `The keyword appears ${mentions} times — natural.`,
      },
      {
        passed: lengthShare >= 0.9,
        text:
          lengthShare >= 0.9
            ? 'Long enough to cover the topic in depth.'
            : `${facts.words.length} of ~${this.targetWordCount} words — add depth where it's thin.`,
      },
    ];
    return this.dimension('searchFit', findings, 'Use the keyword early and cover the topic in depth.');
  }

  private answerReady(facts: DraftFacts): ReadinessDimension {
    const findings: ReadinessFinding[] = [
      {
        passed: facts.covers(facts.opening),
        text: facts.covers(facts.opening) ? 'The opening answers the question directly.' : 'Answer the searcher’s question in the first two sentences.',
      },
      { passed: facts.hasFaq, text: facts.hasFaq ? 'Has an FAQ block AI assistants can quote.' : 'Add a short FAQ — AI assistants quote Q&A blocks directly.' },
      {
        passed: facts.questionSubheadings >= 2,
        text:
          facts.questionSubheadings >= 2
            ? `${facts.questionSubheadings} subheadings are phrased as questions.`
            : 'Phrase two or more subheadings as the questions people ask.',
      },
      {
        passed: facts.document.listCount > 0,
        text: facts.document.listCount > 0 ? 'Uses lists for steps or options.' : 'Turn steps or options into a list — answers engines lift lists.',
      },
    ];
    return this.dimension('answerReady', findings, 'Add a short FAQ — AI assistants quote Q&A blocks directly.');
  }

  private readability(facts: DraftFacts): ReadinessDimension {
    const wordsPerSentence = Math.round(facts.wordsPerSentence);
    const longSentences = facts.longSentences;
    const findings: ReadinessFinding[] = [
      {
        passed: wordsPerSentence <= WORDS_PER_SENTENCE_TARGET,
        text: `About ${wordsPerSentence} words per sentence; under ${WORDS_PER_SENTENCE_TARGET} reads easily.`,
      },
      {
        passed: longSentences.length === 0,
        text:
          longSentences.length === 0
            ? `No sentences over ${LONG_SENTENCE_WORDS} words.`
            : `${longSentences.length} sentences run over ${LONG_SENTENCE_WORDS} words — split them.`,
        examples: longSentences.slice(0, 3).map((sentence) => `${sentence.split(/\s+/).slice(0, 16).join(' ')}…`),
      },
      {
        passed: facts.longParagraphCount === 0,
        text:
          facts.longParagraphCount === 0
            ? 'Paragraphs are short enough to scan.'
            : `${facts.longParagraphCount} paragraphs are over ${LONG_PARAGRAPH_WORDS} words — break them up.`,
      },
      {
        passed: facts.document.subheadings.length >= 3,
        text:
          facts.document.subheadings.length >= 3
            ? `${facts.document.subheadings.length} subheadings guide the reader.`
            : 'Add subheadings every few paragraphs.',
      },
    ];
    return this.dimension('readability', findings, `About ${wordsPerSentence} words per sentence; under ${WORDS_PER_SENTENCE_TARGET} reads easily.`);
  }

  private originality(facts: DraftFacts): ReadinessDimension {
    const findings: ReadinessFinding[] = [
      {
        passed: facts.statisticCount >= 3,
        text:
          facts.statisticCount >= 3
            ? `${facts.statisticCount} specific numbers back up the points.`
            : 'Add specific numbers — first-party data beats generic claims.',
      },
      {
        passed: facts.firstPartyMentions >= 3,
        text:
          facts.firstPartyMentions >= 3
            ? 'Speaks from your own experience (“we”, “our team”).'
            : 'Share what your team sees first-hand — that’s what other pages can’t copy.',
      },
      {
        passed: facts.document.quoteCount > 0,
        text: facts.document.quoteCount > 0 ? 'Includes a quote or testimonial.' : 'Quote an expert or a (consented) client story.',
      },
    ];
    return this.dimension('originality', findings, 'Add first-party numbers, like your average copay or wait time.');
  }

  private trust(facts: DraftFacts): ReadinessDimension {
    const { sourceItems, linkCount } = facts.document;
    const findings: ReadinessFinding[] = [
      { passed: facts.hasReviewer, text: facts.hasReviewer ? 'Names an expert reviewer and date.' : 'Add “Reviewed by [name, credentials] on [date]”.' },
      { passed: sourceItems >= 3, text: sourceItems >= 3 ? `Cites ${sourceItems} sources.` : `Cites ${sourceItems} of 3+ trustworthy sources.` },
      { passed: linkCount >= 3, text: linkCount >= 3 ? `${linkCount} links to related pages.` : 'Link to 3+ related pages on your site.' },
      {
        passed: facts.placeholderCount === 0,
        text: facts.placeholderCount === 0 ? 'No [placeholders] left to fill.' : `${facts.placeholderCount} [placeholders] still need real details.`,
      },
    ];
    return this.dimension('trust', findings, 'Name an expert reviewer and cite sources.');
  }

  /** A dimension's score is the share of its findings the draft passes, on a 30–100 scale. */
  private dimension(key: ReadinessDimensionKey, findings: ReadinessFinding[], advice: string): ReadinessDimension {
    const passedShare = findings.filter((finding) => finding.passed).length / Math.max(1, findings.length);
    const firstGap = findings.find((finding) => !finding.passed);
    return { key, name: READINESS_DIMENSION_NAMES[key], score: Math.round(30 + passedShare * 70), advice: firstGap?.text ?? advice, findings };
  }
}
