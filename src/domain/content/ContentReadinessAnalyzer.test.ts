import { describe, expect, it } from 'vitest';
import { ContentReadinessAnalyzer, READINESS_DIMENSIONS, type DraftDocument } from './ContentReadinessAnalyzer';

const draft = (overrides: Partial<DraftDocument> = {}): DraftDocument => {
  const paragraphs = overrides.paragraphs ?? ['Online therapy for anxiety works well for most people. We see it every week.'];
  return {
    title: 'Online therapy for anxiety',
    paragraphs,
    headings: ['Online therapy for anxiety', ...(overrides.subheadings ?? [])],
    subheadings: [],
    text: paragraphs.join(' '),
    linkCount: 0,
    listCount: 0,
    quoteCount: 0,
    sourceItems: 0,
    ...overrides,
  };
};

const strongDraft = (): DraftDocument => {
  const subheadings = ['How does online therapy for anxiety work?', 'Is it covered by insurance?', 'FAQ'];
  const paragraphs = [
    'Online therapy for anxiety connects you with a licensed therapist by video. We match 92% of clients within 48 hours.',
    'Our team has run 12,000 sessions. In our experience most people feel better within 6 weeks.',
    'What does it cost? Is it private? Both have simple answers. Reviewed by Dr. Lee, PsyD, in 2026.',
  ];
  return draft({
    subheadings,
    headings: ['Online therapy for anxiety', ...subheadings],
    paragraphs,
    text: paragraphs.join(' '),
    linkCount: 4,
    listCount: 1,
    quoteCount: 1,
    sourceItems: 3,
  });
};

describe('ContentReadinessAnalyzer', () => {
  it('scores an empty draft zero and still returns every dimension', () => {
    const report = new ContentReadinessAnalyzer('online therapy for anxiety', 1500).analyze(draft({ paragraphs: [], text: '', title: '' }));
    expect(report.score).toBe(0);
    expect(report.wordCount).toBe(0);
    expect(report.dimensions.map((dimension) => dimension.key)).toEqual([...READINESS_DIMENSIONS]);
  });

  it('passes every publishing check for a complete draft', () => {
    const report = new ContentReadinessAnalyzer('online therapy for anxiety', 40).analyze(strongDraft());
    expect(report.checks.every((check) => check.passed)).toBe(true);
    expect(report.score).toBe(99);
  });

  it('caps the score below 100 and weights length', () => {
    const analyzer = new ContentReadinessAnalyzer('online therapy for anxiety', 10_000);
    const report = analyzer.analyze(strongDraft());
    expect(report.score).toBeLessThan(75);
    expect(report.score).toBeGreaterThanOrEqual(70);
  });

  it('ignores stop words and short words when matching the keyword', () => {
    const report = new ContentReadinessAnalyzer('how to find a therapist near me', 100).analyze(
      draft({ title: 'Find a therapist', paragraphs: ['Find a therapist today.'], text: 'Find a therapist today.' }),
    );
    expect(report.checks[1]).toEqual({ label: 'Keyword in title and opening paragraph', passed: true });
  });

  it('names the keyword words that are missing', () => {
    const report = new ContentReadinessAnalyzer('online therapy for anxiety', 100).analyze(
      draft({ text: 'Online therapy helps.', paragraphs: ['Online therapy helps.'] }),
    );
    const searchFit = report.dimensions.find((dimension) => dimension.key === 'searchFit')!;
    expect(searchFit.findings.find((finding) => !finding.passed && finding.text.startsWith('Not mentioned yet'))?.text).toBe('Not mentioned yet: anxiety.');
  });

  it('flags keyword stuffing', () => {
    const text = Array.from({ length: 10 }, () => 'Anxiety therapy anxiety help.').join(' ');
    const report = new ContentReadinessAnalyzer('anxiety', 10).analyze(draft({ text, paragraphs: [text] }));
    const searchFit = report.dimensions.find((dimension) => dimension.key === 'searchFit')!;
    expect(searchFit.findings.some((finding) => !finding.passed && finding.text.includes('repetitive'))).toBe(true);
  });

  it('quotes long sentences as examples and counts placeholders', () => {
    const long = `${Array.from({ length: 35 }, (_, index) => `word${index}`).join(' ')}.`;
    const text = `${long} Call us at [phone number] today please.`;
    const report = new ContentReadinessAnalyzer('word0', 10).analyze(draft({ text, paragraphs: [text] }));
    const readability = report.dimensions.find((dimension) => dimension.key === 'readability')!;
    const longFinding = readability.findings.find((finding) => finding.text.includes('sentences run over'));
    expect(longFinding?.examples?.[0]).toMatch(/^word0 word1 .*…$/);
    const trust = report.dimensions.find((dimension) => dimension.key === 'trust')!;
    expect(trust.findings.find((finding) => finding.text.includes('[placeholders]'))?.passed).toBe(false);
  });

  it('scores dimensions on a 30–100 scale and advises the first gap', () => {
    const report = new ContentReadinessAnalyzer('online therapy for anxiety', 1500).analyze(draft());
    for (const dimension of report.dimensions) {
      expect(dimension.score).toBeGreaterThanOrEqual(30);
      expect(dimension.score).toBeLessThanOrEqual(100);
    }
    const trust = report.dimensions.find((dimension) => dimension.key === 'trust')!;
    expect(trust.advice).toBe(trust.findings.find((finding) => !finding.passed)?.text);
  });
});
