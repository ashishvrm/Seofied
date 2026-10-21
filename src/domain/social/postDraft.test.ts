import { describe, expect, it } from 'vitest';
import { draftFromPost, draftNetworks, draftProblems, draftTargets, EMPTY_DRAFT } from './postDraft';

const accounts = [
  { id: 'li', network: 'linkedin' as const },
  { id: 'fb', network: 'facebook' as const },
  { id: 'ig', network: 'instagram' as const },
];

describe('post drafts', () => {
  const draft = {
    ...EMPTY_DRAFT,
    accountIds: ['li', 'ig'],
    body: 'Main text',
    linkUrl: ' https://a.example ',
    imageUrl: 'https://cdn/x.png',
    overrides: { instagram: 'IG text' },
  };

  it('builds one version per chosen account, with per-network wording', () => {
    expect(draftNetworks(draft, accounts)).toEqual(['linkedin', 'instagram']);
    expect(draftTargets(draft, accounts)).toEqual([
      { accountId: 'li', body: 'Main text', linkUrl: 'https://a.example', imageUrl: 'https://cdn/x.png' },
      { accountId: 'ig', body: 'IG text', linkUrl: 'https://a.example', imageUrl: 'https://cdn/x.png' },
    ]);
  });

  it('rebuilds the draft from a saved post', () => {
    const post = {
      title: 'Launch',
      targets: draftTargets(draft, accounts).map((target, index) => ({
        ...target,
        id: String(index),
        status: 'pending' as const,
        externalUrl: '',
        error: '',
        publishedAt: null,
      })),
    };
    expect(draftFromPost(post, accounts)).toEqual({ ...draft, title: 'Launch', linkUrl: 'https://a.example' });
  });

  it('explains what blocks publishing', () => {
    expect(draftProblems(EMPTY_DRAFT, accounts)).toEqual(['Choose at least one account.']);
    expect(draftProblems({ ...draft, imageUrl: '' }, accounts)).toEqual(['Instagram posts need an image.']);
  });
});
