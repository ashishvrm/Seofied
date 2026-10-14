import type { PageSummary } from '@/domain/datasets/pageDatasets';
import { formatNumber } from '@/lib/format/formatters';

const MAX_PAGES = 40;

type LlmsTxtSource = { clientName: string; industry: string; primaryDomain: string; pages: readonly PageSummary[] };

/**
 * An llms.txt file (llmstxt.org): a plain map of a site's most important pages that AI tools read
 * to understand which pages matter and what each one covers.
 */
export class LlmsTxtDocument {
  private constructor(readonly text: string) {}

  static build({ clientName, industry, primaryDomain, pages }: LlmsTxtSource): LlmsTxtDocument {
    const origin = LlmsTxtDocument.originOf(primaryDomain);
    const bySection = new Map<string, PageSummary[]>();
    [...pages]
      .sort((first, second) => second.monthlyVisits - first.monthlyVisits)
      .slice(0, MAX_PAGES)
      .forEach((page) => bySection.set(page.section, [...(bySection.get(page.section) ?? []), page]));

    const lines = [
      `# ${clientName}`,
      '',
      `> ${LlmsTxtDocument.summaryOf(clientName, industry)} The pages below are its most visited and most authoritative content.`,
      '',
    ];
    for (const [section, sectionPages] of bySection) {
      lines.push(`## ${section}`, '');
      for (const page of sectionPages) {
        const url = page.path.startsWith('/') ? `${origin}${page.path}` : `https://${page.path.replace(/^https?:\/\//, '')}`;
        lines.push(`- [${LlmsTxtDocument.titleFor(page)}](${url}): ${page.section.toLowerCase()} · ranks for ${formatNumber(page.rankingKeywords)} keywords`);
      }
      lines.push('');
    }
    return new LlmsTxtDocument(lines.join('\n').trimEnd() + '\n');
  }

  /** The page's main search, as a title: "online therapy for anxiety" → "Online therapy for anxiety"; the path when it has none. */
  private static titleFor(page: PageSummary): string {
    const title = page.topKeyword.trim() || page.path;
    return (title.charAt(0).toUpperCase() + title.slice(1)).replace(/[[\]]/g, '');
  }

  /** "halcyon.com", "https://halcyon.com/" and "" all give a usable origin ("" keeps paths relative). */
  private static originOf(primaryDomain: string): string {
    const host = primaryDomain
      .trim()
      .replace(/^https?:\/\//i, '')
      .replace(/\/.*$/, '');
    return host ? `https://${host}` : '';
  }

  private static summaryOf(clientName: string, industry: string): string {
    const kind = industry.trim().toLowerCase();
    if (!kind) return `${clientName}.`;
    return `${clientName} is ${/^[aeiou]/.test(kind) ? 'an' : 'a'} ${kind} provider.`;
  }
}
