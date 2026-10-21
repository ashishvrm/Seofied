'use client';

import { usePathname } from 'next/navigation';
import { useState } from 'react';
import { Avatar, Badge, Button, Card, CardHeader, ConfirmDialog, Text, useToast } from '@/components/ui';
import { useSocialMutations } from '@/data/hooks/useSocialQueries';
import { SOCIAL_NETWORK_INFO, SOCIAL_PROVIDER_INFO, SOCIAL_PROVIDERS, type SocialProvider } from '@/domain/social/socialNetworks';
import type { SocialAccount } from '@/domain/social/socialPost';
import { formatShortDate } from '@/lib/format/formatters';
import styles from './SocialAccountsPanel.module.scss';

/** The client's connected pages and how to connect more (editors). */
export function SocialAccountsPanel({ clientId, accounts, canEdit }: { clientId: string; accounts: readonly SocialAccount[]; canEdit: boolean }) {
  const pathname = usePathname();
  const { disconnect } = useSocialMutations(clientId);
  const { showToast } = useToast();
  const [removing, setRemoving] = useState<SocialAccount | null>(null);
  const connectHref = (provider: SocialProvider) =>
    `/api/clients/${clientId}/social/connect?${new URLSearchParams({ provider, returnTo: `${pathname}?tab=accounts` })}`;

  return (
    <>
      {canEdit ? (
        <Card>
          <CardHeader
            title="Connect accounts"
            description="Sign in as someone who manages the client’s pages. We only ask for what posting needs, and tokens are encrypted."
          />
          <div className={styles.connect}>
            {SOCIAL_PROVIDERS.map((provider) => (
              // A full navigation (not a prefetching link): this starts the network's sign-in.
              <Button key={provider} variant={accounts.length ? 'secondary' : 'primary'} onClick={() => window.location.assign(connectHref(provider))}>
                Connect {SOCIAL_PROVIDER_INFO[provider].label}
              </Button>
            ))}
          </div>
          <Text variant="caption">
            LinkedIn: company pages you administer. Meta: the Facebook Pages you choose, with any Instagram business account linked to them.
          </Text>
        </Card>
      ) : null}
      <Card>
        <CardHeader title="Connected accounts" />
        {accounts.length ? (
          <ul className={styles.list} aria-label="Connected accounts">
            {accounts.map((account) => (
              <li key={account.id} className={styles.row}>
                <Avatar name={account.name.replace(/^@/, '')} size="sm" />
                <span className={styles.text}>
                  <span className={styles.name}>{account.name}</span>
                  <span className={styles.meta}>
                    {SOCIAL_NETWORK_INFO[account.network].label} {SOCIAL_NETWORK_INFO[account.network].accountKind.toLowerCase()}
                    {account.tokenExpiresAt ? ` · access until ${formatShortDate(account.tokenExpiresAt)}` : ''}
                  </span>
                  {account.status === 'needs_reconnect' ? (
                    <span className={styles.problem}>{account.lastError || 'Access expired. Connect again to keep posting.'}</span>
                  ) : null}
                </span>
                <Badge color={account.status === 'active' ? 'success' : 'danger'}>{account.status === 'active' ? 'Connected' : 'Reconnect'}</Badge>
                {canEdit ? (
                  <Button size="sm" variant="ghost" onClick={() => setRemoving(account)} aria-label={`Disconnect ${account.name}`}>
                    Disconnect
                  </Button>
                ) : null}
              </li>
            ))}
          </ul>
        ) : (
          <Text variant="caption">{canEdit ? 'No accounts yet. Connect LinkedIn or Facebook & Instagram above.' : 'No accounts connected yet.'}</Text>
        )}
      </Card>
      <ConfirmDialog
        isOpen={removing !== null}
        title={`Disconnect ${removing?.name ?? ''}?`}
        description="Its token is deleted and it’s removed from unpublished posts. Published posts stay on the network."
        confirmLabel="Disconnect"
        tone="danger"
        isBusy={disconnect.isPending}
        onCancel={() => setRemoving(null)}
        onConfirm={() =>
          removing &&
          disconnect.mutate(removing.id, {
            onSuccess: () => showToast(`${removing.name} disconnected.`),
            onError: () => showToast('We couldn’t disconnect it.'),
            onSettled: () => setRemoving(null),
          })
        }
      />
    </>
  );
}
