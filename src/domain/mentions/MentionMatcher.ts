export type MentionRules = { terms: readonly string[]; contextTerms: readonly string[]; excludedTerms: readonly string[] };

/**
 * Decides whether a piece of text really mentions the query: one of the terms as a whole word or
 * phrase (sources' own search is fuzzy — Hacker News matches "busabase" for "supabase"), one of the
 * context terms when any are set (so "Halcyon" the clinic isn't confused with every other
 * Halcyon), and none of the excluded terms. Case- and accent-insensitive.
 */
export class MentionMatcher {
  private readonly terms: RegExp[];
  private readonly contextTerms: RegExp[];
  private readonly excludedTerms: RegExp[];
  /** The terms as written, case-insensitive, for finding them in the original text. */
  private readonly literalTerms: RegExp[];

  constructor(rules: MentionRules) {
    this.terms = rules.terms.map(wholePhrase);
    this.literalTerms = rules.terms.map((term) => new RegExp(phrasePattern(term.trim()), 'iu'));
    this.contextTerms = rules.contextTerms.map(wholePhrase);
    this.excludedTerms = rules.excludedTerms.map(wholePhrase);
  }

  matches(text: string): boolean {
    const normalized = normalize(text);
    if (!this.terms.some((term) => term.test(normalized))) return false;
    if (this.contextTerms.length && !this.contextTerms.some((term) => term.test(normalized))) return false;
    return !this.excludedTerms.some((term) => term.test(normalized));
  }

  /**
   * About `length` characters of the text around the first term, cut at word boundaries with
   * ellipses — so the reader sees why it matched. The start of the text when no term is found as written.
   */
  excerpt(text: string, length = 400): string {
    const clean = text.replace(/\s+/g, ' ').trim();
    if (clean.length <= length) return clean;
    const found = this.literalTerms.map((term) => term.exec(clean)?.index ?? -1).filter((index) => index >= 0);
    const at = found.length ? Math.min(...found) : 0;
    let start = Math.max(0, at - Math.floor(length / 3));
    if (start > 0) start = clean.indexOf(' ', start) + 1 || start;
    let end = Math.min(clean.length, start + length);
    if (end < clean.length) end = clean.lastIndexOf(' ', end) > start ? clean.lastIndexOf(' ', end) : end;
    return `${start > 0 ? '…' : ''}${clean.slice(start, end).trim()}${end < clean.length ? '…' : ''}`;
  }
}

/** Lower-case, accents removed, so "Café" matches "cafe". */
function normalize(text: string): string {
  return text.normalize('NFKD').replace(/\p{M}/gu, '').toLowerCase();
}

/** A term as a phrase between word boundaries; inner whitespace matches any whitespace or hyphen. */
function wholePhrase(term: string): RegExp {
  return new RegExp(phrasePattern(normalize(term.trim())), 'u');
}

/** The words of a phrase, escaped, between word boundaries; any whitespace or hyphen between them. */
function phrasePattern(phrase: string): string {
  const words = phrase
    .split(/[\s-]+/)
    .filter(Boolean)
    .map((word) => word.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'));
  return `(?<![\\p{L}\\p{N}])${words.join('[\\s-]+')}(?![\\p{L}\\p{N}])`;
}
