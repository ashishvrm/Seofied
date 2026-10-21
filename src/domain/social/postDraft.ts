import { SOCIAL_NETWORK_INFO, targetProblems, type SocialNetwork } from './socialNetworks';
import type { SocialAccount, SocialPost } from './socialPost';

/** What the composer edits: one message, optionally reworded per network, for the chosen accounts. */
export type PostDraft = {
  title: string;
  accountIds: string[];
  body: string;
  linkUrl: string;
  imageUrl: string;
  /** Network-specific wording; absent networks use the main text. */
  overrides: Partial<Record<SocialNetwork, string>>;
};

export const EMPTY_DRAFT: PostDraft = { title: '', accountIds: [], body: '', linkUrl: '', imageUrl: '', overrides: {} };

type AccountNetwork = Pick<SocialAccount, 'id' | 'network'>;

/** The networks among the chosen accounts, in a stable order. */
export function draftNetworks(draft: Pick<PostDraft, 'accountIds'>, accounts: readonly AccountNetwork[]): SocialNetwork[] {
  const chosen = new Set(accounts.filter((account) => draft.accountIds.includes(account.id)).map((account) => account.network));
  return (Object.keys(SOCIAL_NETWORK_INFO) as SocialNetwork[]).filter((network) => chosen.has(network));
}

export function bodyFor(draft: PostDraft, network: SocialNetwork): string {
  return draft.overrides[network] ?? draft.body;
}

/** One saved version per chosen account. */
export function draftTargets(draft: PostDraft, accounts: readonly AccountNetwork[]): { accountId: string; body: string; linkUrl: string; imageUrl: string }[] {
  return accounts
    .filter((account) => draft.accountIds.includes(account.id))
    .map((account) => ({ accountId: account.id, body: bodyFor(draft, account.network), linkUrl: draft.linkUrl.trim(), imageUrl: draft.imageUrl }));
}

/** Rebuilds the draft from a saved post: the first version's text is the main text; differing networks become overrides. */
export function draftFromPost(post: Pick<SocialPost, 'title' | 'targets'>, accounts: readonly AccountNetwork[]): PostDraft {
  const [first] = post.targets;
  if (!first) return { ...EMPTY_DRAFT, title: post.title };
  const overrides: PostDraft['overrides'] = {};
  for (const target of post.targets) {
    const network = accounts.find((account) => account.id === target.accountId)?.network;
    if (network && target.body !== first.body) overrides[network] = target.body;
  }
  return {
    title: post.title,
    accountIds: post.targets.map((target) => target.accountId),
    body: first.body,
    linkUrl: first.linkUrl,
    imageUrl: first.imageUrl,
    overrides,
  };
}

/** Everything that would stop the post from publishing, per network. */
export function draftProblems(draft: PostDraft, accounts: readonly AccountNetwork[]): string[] {
  const networks = draftNetworks(draft, accounts);
  if (!networks.length) return ['Choose at least one account.'];
  return networks.flatMap((network) => targetProblems(network, { body: bodyFor(draft, network), linkUrl: draft.linkUrl.trim(), imageUrl: draft.imageUrl }));
}
