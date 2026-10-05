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
    const origin = `https://${primaryDomain}`;
    const bySection = new Map<string, PageSummary[]>();
    [...pages]
      .sort((first, second) => second.monthlyVisits - first.monthlyVisits)
      .slice(0, MAX_PAGES)
      .forEach((page) => bySection.set(page.section, [...(bySection.get(page.section) ?? []), page]));

    const lines = [
      `# ${clientName}`,
      '',
      `> ${clientName} is a ${industry.toLowerCase()} provider. The pages below are its most visited and most authoritative content.`,
      '',
    ];
    for (const [section, sectionPages] of bySection) {
      lines.push(`## ${section}`, '');
      for (const page of sectionPages) {
        const url = page.path.startsWith('/') ? `${origin}${page.path}` : `https://${page.path}`;
        lines.push(`- [${LlmsTxtDocument.titleFor(page)}](${url}): ${page.section.toLowerCase()} · ranks for ${formatNumber(page.rankingKeywords)} keywords`);
      }
      lines.push('');
    }
    return new LlmsTxtDocument(lines.join('\n').trimEnd() + '\n');
  }

  /** The page's main search, as a title: "online therapy for anxiety" → "Online therapy for anxiety". */
  private static titleFor(page: PageSummary): string {
    return page.topKeyword.charAt(0).toUpperCase() + page.topKeyword.slice(1);
  }
}
