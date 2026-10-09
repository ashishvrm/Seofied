'use client';

import { useSearchParams } from 'next/navigation';
import { Accent, ButtonLink, Card, CardHeader, EmptyState, LoadingState, ScreenHero, Text } from '@/components/ui';
import { useGoogleConnectionsQuery } from '@/data/hooks/useGoogleQueries';
import { connectionCovers } from '@/domain/integrations/googleProducts';
import { routes } from '@/domain/navigation/routes';
import { useWorkspace } from '../workspace/WorkspaceProvider';
import styles from './Onboarding.module.scss';
import { OnboardingFrame } from './OnboardingFrame';

type NextStep = { title: string; detail: string; href: string; action: string; done?: boolean };

/** After adding a client: what to do next so its data starts arriving. */
export function ClientReadyScreen() {
  const clientSlug = useSearchParams().get('client') ?? '';
  const { session, clients, isLoadingClients } = useWorkspace();
  const googleConnections = useGoogleConnectionsQuery(session.membership.workspaceId).data ?? [];
  const client = clients.find((candidate) => candidate.slug === clientSlug);

  if (isLoadingClients)
    return (
      <OnboardingFrame>
        <LoadingState />
      </OnboardingFrame>
    );
  if (!client)
    return (
      <OnboardingFrame>
        <EmptyState message="We couldn’t find that client. It may not be shared with you." />
      </OnboardingFrame>
    );

  const searchConsoleConnected = googleConnections.some((connection) => connectionCovers(connection, 'search_console'));
  const analyticsConnected = googleConnections.some((connection) => connectionCovers(connection, 'ga4'));
  const steps: NextStep[] = [
    {
      title: 'Connect Search Console and Google Analytics',
      detail:
        searchConsoleConnected && analyticsConnected
          ? 'Google is connected for the workspace; link this client’s GA4 property and Search Console site from its Dashboard.'
          : 'Clicks, rankings and traffic come from these. One connection covers every client.',
      href: searchConsoleConnected && analyticsConnected ? routes.clientScreen(client, 'dashboard') : routes.settings('integrations'),
      action: searchConsoleConnected && analyticsConnected ? 'Link properties' : 'Connect',
      done: searchConsoleConnected && analyticsConnected,
    },
    {
      title: 'Choose keywords to track',
      detail: 'Paste a list, import a CSV, or let AI suggest some from the topics you added.',
      href: routes.clientScreen(client, 'rankings'),
      action: 'Add keywords',
    },
    {
      title: 'Add the business locations',
      detail: 'For local rankings, directory citations and business profiles.',
      href: routes.clientScreen(client, 'citations', { tab: 'locations' }),
      action: 'Add locations',
    },
    {
      title: 'Share with the client',
      detail: 'Invite their team as client viewers: they see dashboards and reports, nothing else.',
      href: routes.clientScreen(client, 'overview'),
      action: 'Open and share',
    },
  ];

  return (
    <OnboardingFrame>
      <ScreenHero
        eyebrow="Client added"
        title={
          <>
            <Accent>{client.name}</Accent> is set up
          </>
        }
        description={`${client.primaryDomain ?? ''}${client.sitesCount > 1 ? ` and ${client.sitesCount - 1} more site${client.sitesCount > 2 ? 's' : ''}` : ''}. These steps get its numbers flowing.`}
      >
        <ButtonLink href={routes.clientScreen(client, 'overview')} variant="primary">
          Open {client.name} →
        </ButtonLink>
      </ScreenHero>
      <Card>
        <CardHeader title="Next steps" />
        <ol className={styles.checklist}>
          {steps.map((step) => (
            <li key={step.title} className={styles.checkItem}>
              <span className={styles.checkText}>
                <span className={styles.checkTitle}>
                  {step.done ? '✓ ' : ''}
                  {step.title}
                </span>
                <Text variant="meta">{step.detail}</Text>
              </span>
              <ButtonLink size="sm" href={step.href}>
                {step.action}
              </ButtonLink>
            </li>
          ))}
        </ol>
      </Card>
    </OnboardingFrame>
  );
}
