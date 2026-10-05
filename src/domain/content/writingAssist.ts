/** AI helpers in the editor toolbar; each one fixes a readiness check. */
export const WRITING_ASSISTS = ['faq', 'sources', 'expand', 'links'] as const;

export type WritingAssist = (typeof WRITING_ASSISTS)[number];

export const WRITING_ASSIST_COPY: Record<WritingAssist, { label: string; done: string }> = {
  faq: { label: 'Add FAQ', done: 'Added an FAQ block from the questions people ask AI assistants.' },
  sources: { label: 'Add sources', done: 'Added cited sources — check each link before publishing.' },
  expand: { label: 'Expand', done: 'Expanded the draft where your cursor is.' },
  links: { label: 'Add internal links', done: 'Linked related pages on the site.' },
};
