import type { DraftDocument } from '@/domain/content/ContentReadinessAnalyzer';

const BLOCK_ELEMENTS = 'h1, h2, h3, h4, h5, h6, p, li, blockquote, div';

/** Extracts what the readiness checks need from draft HTML (browser only: uses DOMParser). */
export function parseDraftDocument(html: string): DraftDocument {
  const document = parseHtml(html);
  const textOf = (element: Element) => (element.textContent ?? '').trim();
  const headings = [...document.querySelectorAll('h1, h2, h3')];
  const sourcesHeading = headings.find((heading) => /sources|references/i.test(textOf(heading)));
  let sourceItems = 0;
  if (sourcesHeading) {
    const list = sourcesHeading.nextElementSibling;
    sourceItems = list && /^(OL|UL)$/.test(list.tagName) ? list.querySelectorAll('li').length : 0;
  }
  return {
    title: textOf(document.querySelector('h1') ?? document.body),
    paragraphs: [...document.querySelectorAll('p')].map(textOf).filter(Boolean),
    headings: headings.map(textOf),
    subheadings: [...document.querySelectorAll('h2, h3')].map(textOf).filter(Boolean),
    text: readableText(document),
    linkCount: document.querySelectorAll('a').length,
    listCount: document.querySelectorAll('ul, ol').length,
    quoteCount: document.querySelectorAll('blockquote').length,
    sourceItems,
  };
}

/** Plain text for previews (never renders stored HTML directly). */
export function draftExcerpt(html: string, maxCharacters = 600): string {
  const text = readableText(parseHtml(html));
  return text.length > maxCharacters ? `${text.slice(0, maxCharacters).trimEnd()}…` : text;
}

function parseHtml(html: string): Document {
  return new DOMParser().parseFromString(html, 'text/html');
}

/** The document's text with blocks separated, so "Title</h1><p>First" doesn't read as "TitleFirst". */
function readableText(document: Document): string {
  for (const block of document.body.querySelectorAll(BLOCK_ELEMENTS)) block.append(' ');
  return (document.body.textContent ?? '').replace(/\s+/g, ' ').trim();
}
