import type { PaletteColor } from '@/lib/ui/paletteColor';

export const SOCIAL_NETWORKS = ['linkedin', 'facebook', 'instagram'] as const;
export type SocialNetwork = (typeof SOCIAL_NETWORKS)[number];

/** The sign-in a network's accounts come through (Meta covers Facebook Pages and Instagram). */
export const SOCIAL_PROVIDERS = ['linkedin', 'meta'] as const;
export type SocialProvider = (typeof SOCIAL_PROVIDERS)[number];

type NetworkInfo = {
  label: string;
  /** What kind of account posts are published from. */
  accountKind: string;
  provider: SocialProvider;
  maxLength: number;
  maxHashtags: number | null;
  requiresImage: boolean;
  /** Links are clickable in the post (Instagram captions aren't). */
  supportsLinks: boolean;
  color: PaletteColor;
};

export const SOCIAL_NETWORK_INFO: Record<SocialNetwork, NetworkInfo> = {
  linkedin: {
    label: 'LinkedIn',
    accountKind: 'Company page',
    provider: 'linkedin',
    maxLength: 3000,
    maxHashtags: null,
    requiresImage: false,
    supportsLinks: true,
    color: 'chart-1',
  },
  facebook: {
    label: 'Facebook',
    accountKind: 'Page',
    provider: 'meta',
    maxLength: 63206,
    maxHashtags: null,
    requiresImage: false,
    supportsLinks: true,
    color: 'chart-2',
  },
  instagram: {
    label: 'Instagram',
    accountKind: 'Business account',
    provider: 'meta',
    maxLength: 2200,
    maxHashtags: 30,
    requiresImage: true,
    supportsLinks: false,
    color: 'chart-5',
  },
};

export const SOCIAL_PROVIDER_INFO: Record<SocialProvider, { label: string; networks: readonly SocialNetwork[] }> = {
  linkedin: { label: 'LinkedIn', networks: ['linkedin'] },
  meta: { label: 'Facebook & Instagram', networks: ['facebook', 'instagram'] },
};

export type TargetDraft = { body: string; linkUrl: string; imageUrl: string };

/** What would stop a post from publishing on a network, in plain words (empty when it's fine). */
export function targetProblems(network: SocialNetwork, draft: TargetDraft): string[] {
  const info = SOCIAL_NETWORK_INFO[network];
  const problems: string[] = [];
  const text = draft.body.trim();
  if (!text && !draft.imageUrl) problems.push(`${info.label} needs some text.`);
  if (characterCount(draft.body) > info.maxLength)
    problems.push(
      `${info.label} allows ${info.maxLength.toLocaleString('en-US')} characters (this has ${characterCount(draft.body).toLocaleString('en-US')}).`,
    );
  if (info.requiresImage && !draft.imageUrl) problems.push(`${info.label} posts need an image.`);
  if (info.maxHashtags !== null && hashtags(draft.body).length > info.maxHashtags) problems.push(`${info.label} allows up to ${info.maxHashtags} hashtags.`);
  if (draft.linkUrl && !/^https?:\/\/\S+\.\S+/.test(draft.linkUrl)) problems.push('The link must be a full web address.');
  return problems;
}

/** Characters as people count them (emoji and accented letters count once). */
export function characterCount(text: string): number {
  return [...new Intl.Segmenter('en', { granularity: 'grapheme' }).segment(text)].length;
}

export function hashtags(text: string): string[] {
  return [...text.matchAll(/(?:^|\s)#([\p{L}\p{N}_]+)/gu)].map((match) => match[1]);
}

/** Instagram captions can't hold clickable links, so the link is appended as text for the reader. */
export function bodyForNetwork(network: SocialNetwork, draft: TargetDraft): string {
  if (network === 'instagram' && draft.linkUrl && !draft.body.includes(draft.linkUrl)) return `${draft.body.trim()}\n\n${draft.linkUrl}`.trim();
  return draft.body;
}
