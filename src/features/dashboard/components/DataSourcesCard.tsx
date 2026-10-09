import { ButtonLink, Card, CardHeader } from '@/components/ui';
import { findIntegration, type IntegrationConnection } from '@/domain/integrations/integrationCatalog';
import { routes } from '@/domain/navigation/routes';
import type { AppScreen } from '@/domain/navigation/screens';
import { pluralize } from '@/lib/format/formatters';
import { classNames } from '@/lib/ui/classNames';
import styles from './DataSourcesCard.module.scss';
import { useActiveClient } from '../../workspace/ActiveClientProvider';

type SourceState = 'live' | 'off';

type DataSource = {
  key: string;
  name: string;
  /** Two letters shown in the source's mark. */
  monogram: string;
  state: SourceState;
  stateLabel: string;
  detail: string;
  /** Where the source's numbers are explored, or where it is connected when it is off. */
  href: string;
  actionLabel: string;
};

const CONNECTED_TOOLS: readonly { key: string; monogram: string; screen: AppScreen; query?: Record<string, string>; actionLabel: string }[] = [
  { key: 'google_analytics_4', monogram: 'GA', screen: 'analytics', query: { tab: 'ga4' }, actionLabel: 'Open report' },
  { key: 'google_search_console', monogram: 'SC', screen: 'analytics', query: { tab: 'searchConsole' }, actionLabel: 'Open report' },
  { key: 'google_business_profile', monogram: 'BP', screen: 'gbp', actionLabel: 'Open profiles' },
  { key: 'google_ads', monogram: 'Ad', screen: 'ads', actionLabel: 'Open ads' },
];

type DataSourcesCardProps = {
  integrations: readonly IntegrationConnection[];
  listingCount: number;
  directoryCount: number;
};

/** Where the dashboard's numbers come from: each tool's state, what it brings in and the next step. */
export function DataSourcesCard({ integrations, listingCount, directoryCount }: DataSourcesCardProps) {
  const client = useActiveClient();
  const sources: DataSource[] = [
    ...CONNECTED_TOOLS.map((tool) => {
      const connection = integrations.find((candidate) => candidate.providerKey === tool.key && candidate.isConnected);
      const name = findIntegration(tool.key)?.name ?? tool.key;
      if (!connection) {
        return {
          key: tool.key,
          name,
          monogram: tool.monogram,
          state: 'off' as const,
          stateLabel: 'Not connected',
          detail: 'Connect to bring its numbers in.',
          href: routes.settings('integrations'),
          actionLabel: 'Connect',
        };
      }
      return {
        key: tool.key,
        name,
        monogram: tool.monogram,
        state: 'live' as const,
        stateLabel: 'Connected',
        detail: connection.statusDetail || 'Connected',
        href: routes.clientScreen(client, tool.screen, tool.query),
        actionLabel: tool.actionLabel,
      };
    }),
    {
      key: 'listings',
      name: 'Listings',
      monogram: 'Li',
      state: listingCount ? 'live' : 'off',
      stateLabel: listingCount ? 'Tracking' : 'Not set up',
      detail: listingCount ? `${pluralize(listingCount, 'location')} tracked` : 'No locations yet.',
      href: routes.clientScreen(client, 'gbp'),
      actionLabel: listingCount ? 'Open listings' : 'Add locations',
    },
    {
      key: 'citations',
      name: 'Citations',
      monogram: 'Ci',
      state: directoryCount ? 'live' : 'off',
      stateLabel: directoryCount ? 'Tracking' : 'Not set up',
      detail: directoryCount ? `${pluralize(directoryCount, 'directory', 'directories')} checked` : 'No directories checked yet.',
      href: routes.clientScreen(client, 'citations'),
      actionLabel: directoryCount ? 'Open citations' : 'Start a scan',
    },
  ];
  const liveCount = sources.filter((source) => source.state === 'live').length;

  return (
    <Card>
      <CardHeader
        title="Data sources"
        description={`${liveCount} of ${sources.length} sending data`}
        action={
          <ButtonLink size="sm" variant="ghost" href={routes.settings('integrations')}>
            Manage integrations →
          </ButtonLink>
        }
      />
      <ul className={styles.sources} aria-label="Data sources">
        {sources.map((source) => (
          <li key={source.key} className={classNames(styles.source, styles[source.state])}>
            <div className={styles.heading}>
              <span className={styles.mark} aria-hidden="true">
                {source.monogram}
              </span>
              <span className={styles.title}>
                <span className={styles.name}>{source.name}</span>
                <span className={styles.state}>
                  <span className={styles.stateDot} aria-hidden="true" />
                  {source.stateLabel}
                </span>
              </span>
            </div>
            <p className={styles.detail}>{source.detail}</p>
            <ButtonLink
              className={styles.action}
              size="sm"
              variant={source.state === 'off' ? 'primary' : 'secondary'}
              href={source.href}
              aria-label={`${source.actionLabel}: ${source.name}`}
            >
              {source.actionLabel}
            </ButtonLink>
          </li>
        ))}
      </ul>
    </Card>
  );
}
