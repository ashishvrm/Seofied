'use client';

import { Accent, Button, ButtonLink } from '@/components/ui';
import { useDatasetQuery } from '@/data/hooks/useDatasetQueries';
import { describeMarkets, hasMeasurements, type ClientSummary } from '@/domain/clients/client';
import { overviewSummaryDataset } from '@/domain/datasets/overviewDatasets';
import { routes } from '@/domain/navigation/routes';
import { formatRelativeTimeInline } from '@/lib/format/formatters';
import { describeVisibilityChange } from '../overviewHeadlines';
import styles from './OverviewHero.module.scss';

/** The client's headline: how visibility moved this quarter and the analyst summary. */
export function OverviewHero({ client, onShare }: { client: ClientSummary; onShare: () => void }) {
  const summary = useDatasetQuery(overviewSummaryDataset, client.id).data;
  return (
    <section className={styles.hero}>
      <div className={styles.topLine}>
        <div className={styles.meta}>
          <span className={styles.client}>{client.name}</span>
          <span className={styles.client}>{[client.industry, describeMarkets(client.markets)].filter(Boolean).join(' · ')}</span>
          {summary ? <span className={styles.updated}>Updated {formatRelativeTimeInline(summary.refreshedAt)}</span> : null}
        </div>
        <div className={styles.actions}>
          <Button onClick={onShare}>Share with client</Button>
          <ButtonLink href={routes.clientScreen(client.id, 'reports')} variant="primary">
            Create report
          </ButtonLink>
        </div>
      </div>
      <h1 className={styles.headline}>
        {hasMeasurements(client) ? (
          <>
            {client.name} is <Accent>{describeVisibilityChange(client.visibilityChange)}</Accent> this quarter.
          </>
        ) : (
          <>
            {client.name} is <Accent>getting set up</Accent>.
          </>
        )}
      </h1>
      {summary ? <p className={styles.narrative}>{summary.value.narrative}</p> : <p className={styles.narrative}>{client.statusNote}</p>}
    </section>
  );
}
