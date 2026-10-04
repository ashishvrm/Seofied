'use client';

import { DatasetBoundary } from '@/components/data/DatasetBoundary';
import { Card, CardHeader, StatusDot } from '@/components/ui';
import { overviewEventsDataset } from '@/domain/datasets/overviewDatasets';
import { formatShortDate } from '@/lib/format/formatters';
import styles from './WhatChangedCard.module.scss';

/** Events Seofied linked to movement in the client's data. */
export function WhatChangedCard({ clientId }: { clientId: string }) {
  return (
    <Card grow={1} basis={300}>
      <CardHeader title="What changed" description="Events Seofied linked to movement in your data." />
      <DatasetBoundary definition={overviewEventsDataset} ownerId={clientId}>
        {({ items }) => (
          <ol className={styles.timeline}>
            {items.map((event) => (
              <li key={event.date + event.title} className={styles.event}>
                <span className={styles.date}>{formatShortDate(event.date)}</span>
                <StatusDot color={event.impact === 'negative' ? 'danger' : 'ink'} />
                <span>
                  <span className={styles.title}>{event.title}</span>
                  <span className={styles.detail}>{event.detail}</span>
                </span>
              </li>
            ))}
          </ol>
        )}
      </DatasetBoundary>
    </Card>
  );
}
