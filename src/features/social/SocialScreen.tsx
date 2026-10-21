'use client';

import { useSearchParams } from 'next/navigation';
import { useState } from 'react';
import { QueryBoundary } from '@/components/data/QueryBoundary';
import { Accent, Button, Modal, NoticeBanner, Page, ScreenHero, SegmentedControl, StatTile, StatTileRow } from '@/components/ui';
import { useSocialAccountsQuery, useSocialPostsQuery } from '@/data/hooks/useSocialQueries';
import { socialSummary, type SocialAccount, type SocialPost } from '@/domain/social/socialPost';
import { formatNumber, pluralize } from '@/lib/format/formatters';
import { useUrlTab } from '@/lib/hooks/useUrlTab';
import { useActiveClient } from '../workspace/ActiveClientProvider';
import { useWorkspace } from '../workspace/WorkspaceProvider';
import { PostComposer } from './components/PostComposer';
import { SocialAccountsPanel } from './components/SocialAccountsPanel';
import { SocialCalendar } from './components/SocialCalendar';
import { SocialPostList } from './components/SocialPostList';
import styles from './SocialScreen.module.scss';

const TABS = [
  { value: 'calendar', label: 'Calendar' },
  { value: 'posts', label: 'Posts' },
  { value: 'accounts', label: 'Accounts' },
] as const;

const OUTCOME_MESSAGES: Record<string, { tone: 'info' | 'warning'; text: string }> = {
  connected: { tone: 'info', text: 'Accounts connected. Choose them when you write a post.' },
  not_configured: { tone: 'warning', text: 'This network isn’t set up on the server yet (see README → Social publishing).' },
  denied: { tone: 'warning', text: 'The connection was cancelled.' },
  expired: { tone: 'warning', text: 'The sign-in took too long. Please try again.' },
  failed: { tone: 'warning', text: 'Connecting failed.' },
};

type ComposerState = { post: SocialPost | null; day: Date | null } | null;

/** Plan, approve and publish the client's posts on LinkedIn, Facebook and Instagram. */
export function SocialScreen() {
  const client = useActiveClient();
  const accountsQuery = useSocialAccountsQuery(client.id);
  const postsQuery = useSocialPostsQuery(client.id);
  return (
    <Page>
      <QueryBoundary query={accountsQuery} loadingMessage="Loading social…">
        {(accounts) => (
          <QueryBoundary query={postsQuery} loadingMessage="Loading posts…">
            {(posts) => <SocialView accounts={accounts} posts={posts} />}
          </QueryBoundary>
        )}
      </QueryBoundary>
    </Page>
  );
}

function SocialView({ accounts, posts }: { accounts: readonly SocialAccount[]; posts: readonly SocialPost[] }) {
  const client = useActiveClient();
  const { permissions } = useWorkspace();
  const canEdit = permissions.canEditClientData;
  const [tab, openTab] = useUrlTab(TABS, accounts.length ? 'calendar' : 'accounts');
  const [composer, setComposer] = useState<ComposerState>(null);
  const params = useSearchParams();
  const outcome = OUTCOME_MESSAGES[params.get('social') ?? ''];

  const [now] = useState(() => Date.now());
  const { scheduledThisWeek, withClient, publishedThisMonth, needsAttention } = socialSummary(posts, now);
  const openPost = (post: SocialPost) => setComposer({ post, day: null });
  const newPost = (day: Date | null = null) => setComposer({ post: null, day });

  return (
    <>
      <ScreenHero
        eyebrow="Social"
        context={`${pluralize(accounts.length, 'account')} connected · LinkedIn, Facebook and Instagram`}
        title={
          needsAttention ? (
            <>
              <Accent>{pluralize(needsAttention, 'post')}</Accent> need{needsAttention === 1 ? 's' : ''} attention.
            </>
          ) : (
            <>
              Plan it, get it <Accent>approved</Accent>, let it publish.
            </>
          )
        }
        description="Write once for every account, send the client a link to approve it (no sign-in), and Seofied publishes on time and reports back."
        actions={
          canEdit && accounts.length ? (
            <Button size="sm" variant="primary" onClick={() => newPost()}>
              New post
            </Button>
          ) : null
        }
      >
        <StatTileRow>
          <StatTile label="Scheduled, next 7 days" value={formatNumber(scheduledThisWeek)} />
          <StatTile label="With the client" value={formatNumber(withClient)} />
          <StatTile label="Published, 30 days" value={formatNumber(publishedThisMonth)} />
          <StatTile label="Needs attention" value={formatNumber(needsAttention)} tone={needsAttention ? 'danger' : 'default'} />
        </StatTileRow>
      </ScreenHero>

      {outcome ? (
        <NoticeBanner tone={outcome.tone} lead={params.get('social') === 'connected' ? 'Connected.' : undefined}>
          {params.get('social') === 'failed' && params.get('socialDetail') ? params.get('socialDetail') : outcome.text}
        </NoticeBanner>
      ) : null}

      <div className={styles.tabs}>
        <SegmentedControl label="Social views" options={TABS} value={tab} onChange={openTab} />
      </div>
      {tab === 'calendar' ? (
        <SocialCalendar posts={posts} accounts={accounts} canEdit={canEdit && accounts.length > 0} onOpenPost={openPost} onNewPost={newPost} />
      ) : null}
      {tab === 'posts' ? <SocialPostList posts={posts} accounts={accounts} onOpenPost={openPost} /> : null}
      {tab === 'accounts' ? <SocialAccountsPanel clientId={client.id} accounts={accounts} canEdit={canEdit} /> : null}

      <Modal isOpen={composer !== null} onClose={() => setComposer(null)} label="Social post" placement="sheet" width="xl">
        {composer ? (
          <PostComposer
            key={composer.post?.id ?? 'new'}
            clientId={client.id}
            accounts={accounts}
            post={composer.post}
            initialDate={composer.day}
            canEdit={canEdit}
            onClose={() => setComposer(null)}
          />
        ) : null}
      </Modal>
    </>
  );
}
