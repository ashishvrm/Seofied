import 'server-only';

const CODE_FENCE = /^```(?:html)?\s*|\s*```$/gi;
const DANGEROUS_ELEMENTS = /<(script|style|iframe|object|embed|form|input|button|textarea|select)\b[\s\S]*?(?:<\/\1>|\/?>)/gi;
const EVENT_HANDLER_ATTRIBUTES = /\s+on[a-z]+\s*=\s*(?:"[^"]*"|'[^']*'|[^\s>]+)/gi;
const STYLE_ATTRIBUTES = /\s+style\s*=\s*(?:"[^"]*"|'[^']*')/gi;
// Newlines between tags would become empty paragraphs in the editor.
const WHITESPACE_BETWEEN_TAGS = />\s+</g;
const SCRIPT_URLS = /\s+(href|src)\s*=\s*(["'])\s*(?:javascript|data|vbscript):[^"']*\2/gi;

/**
 * HTML written by a model, tidied for the editor. The editor's schema is the real sanitizer (it
 * keeps only headings, paragraphs, lists, quotes, links and inline marks); this removes fences
 * and anything executable so raw output is never risky even if it's displayed elsewhere.
 */
export class AiHtmlFragment {
  private constructor(readonly html: string) {}

  static from(modelOutput: string): AiHtmlFragment {
    const html = modelOutput
      .trim()
      .replace(CODE_FENCE, '')
      .replace(DANGEROUS_ELEMENTS, '')
      .replace(EVENT_HANDLER_ATTRIBUTES, '')
      .replace(STYLE_ATTRIBUTES, '')
      .replace(SCRIPT_URLS, '')
      .replace(WHITESPACE_BETWEEN_TAGS, '><')
      .trim();
    return new AiHtmlFragment(html);
  }

  get isEmpty(): boolean {
    return this.html.replace(/<[^>]+>/g, '').trim().length === 0;
  }
}
