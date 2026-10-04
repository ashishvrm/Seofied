'use client';

import { Accent, ButtonLink, Card, Page, Text } from '@/components/ui';
import { routes } from '@/domain/navigation/routes';
import { firstNameOf } from '@/domain/workspace/session';
import { needsAttention } from '@/domain/clients/client';
import { formatToday, greetingFor } from '@/lib/format/formatters';
import { useWorkspace } from '../workspace/WorkspaceProvider';
import { ClientTable } from './ClientTable';
import styles from './PortfolioScreen.module.scss';

/** "All clients": every client project, sorted so the ones that need attention come first. */
export function PortfolioScreen() {
  const { session, clients, permissions, isLoadingClients } = useWorkspace();
  const clientsNeedingAttention = clients.filter(needsAttention).length;
  const sortedClients = [...clients].sort((first, second) => second.attentionLevel - first.attentionLevel);

  return (
    <Page>
      <Card padding="hero" stacked={false} className={styles.hero}>
        <div className={styles.heroText}>
          <span className={styles.dateline}>
            {session.membership.workspaceName} · {formatToday()}
          </span>
          <h1 className={styles.headline}>
            {greetingFor(firstNameOf(session.user))}{' '}
            {clientsNeedingAttention ? (
              <>
                <Accent>
                  {clientsNeedingAttention} client{clientsNeedingAttention === 1 ? '' : 's'}
                </Accent>{' '}
                need{clientsNeedingAttention === 1 ? 's' : ''} you today.
              </>
            ) : (
              <>
                <Accent>Every client</Accent> is on track.
              </>
            )}
          </h1>
          <Text variant="lead">Everyone else is stable or growing. Sorted by what needs attention first.</Text>
        </div>
        {permissions.canCreateClients ? (
          <ButtonLink href={routes.onboarding()} variant="primary" size="lg" trailing="+">
            New client
          </ButtonLink>
        ) : null}
      </Card>

      <ClientTable clients={sortedClients} isLoading={isLoadingClients} />
    </Page>
  );
}
