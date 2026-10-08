'use client';

import { useSearchParams } from 'next/navigation';
import { Accent, ButtonLink, Card, CardHeader, EmptyState, LoadingState, ScreenHero, Text } from '@/components/ui';
import { useIntegrationsQuery } from '@/data/hooks/useIntegrationQueries';
import { isConnected } from '@/domain/integrations/integrationCatalog';
import { routes } from '@/domain/navigation/routes';
import { useWorkspace } from '../workspace/WorkspaceProvider';
import styles from './Onboarding.module.scss';
import { OnboardingFrame } from './OnboardingFrame';

type NextStep = { title: string; detail: string; href: string; action: string; done?: boolean };

/** After adding a client: what to do next so its data starts arriving. */
export function ClientReadyScreen() {
  const clientId = useSearchParams().get('client') ?? '';
  const { session, clients, isLoadingClients } = useWorkspace();
  const integrations = useIntegrationsQuery(session.membership.workspaceId).data ?? [];
  const client = clients.find((candidate) => candidate.id === clientId);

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

  const searchConsoleConnected = isConnected(integrations, 'google_search_console');
  const analyticsConnected = isConnected(integrations, 'google_analytics_4');
  const steps: NextStep[] = [
    {
      title: 'Connect Search Console and Google Analytics',
      detail:
        searchConsoleConnected && analyticsConnected
          ? 'Both are connected for the workspace; add this client’s properties there.'
          : 'Clicks, rankings and traffic come from these. One connection covers every client.',
      href: routes.settings('integrations'),
      action: searchConsoleConnected && analyticsConnected ? 'Review' : 'Connect',
      done: searchConsoleConnected && analyticsConnected,
    },
    {
      title: 'Choose keywords to track',
      detail: 'Paste a list, import a CSV, or let AI suggest some from the topics you added.',
      href: routes.clientScreen(client.id, 'rankings'),
      action: 'Add keywords',
    },
    {
      title: 'Add the business locations',
      detail: 'For local rankings, directory citations and business profiles.',
      href: routes.clientScreen(client.id, 'citations', { tab: 'locations' }),
      action: 'Add locations',
    },
    {
      title: 'Share with the client',
      detail: 'Invite their team as client viewers: they see dashboards and reports, nothing else.',
      href: routes.clientScreen(client.id, 'overview'),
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
        <ButtonLink href={routes.clientScreen(client.id, 'overview')} variant="primary">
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
