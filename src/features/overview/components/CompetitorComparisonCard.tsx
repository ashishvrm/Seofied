'use client';

import Link from 'next/link';
import { DatasetBoundary } from '@/components/data/DatasetBoundary';
import { Card, CardHeader, DeltaBadge, ProgressBar } from '@/components/ui';
import { competitorLandscapeDataset } from '@/domain/datasets/competitorDatasets';
import { routes } from '@/domain/navigation/routes';
import { classNames } from '@/lib/ui/classNames';
import styles from './CompetitorComparisonCard.module.scss';
import { useActiveClient } from '../../workspace/ActiveClientProvider';

const COMPETITORS_SHOWN = 3;

type ComparisonRow = { name: string; visibility: number; change: number; isClient: boolean };

/** Visibility side by side with the closest competitors, highest first. */
export function CompetitorComparisonCard() {
  const client = useActiveClient();
  return (
    <Card>
      <CardHeader
        title="You vs. competitors"
        action={
          <Link href={routes.clientScreen(client, 'competitors')} className={styles.link}>
            Competitors →
          </Link>
        }
      />
      <DatasetBoundary definition={competitorLandscapeDataset} ownerId={client.id}>
        {(landscape) => {
          const rows: ComparisonRow[] = [
            { name: 'You', visibility: landscape.client.visibility, change: landscape.client.visibilityChange, isClient: true },
            ...landscape.competitors.slice(0, COMPETITORS_SHOWN).map((competitor) => ({
              name: competitor.domain,
              visibility: competitor.visibility,
              change: competitor.visibilityChange,
              isClient: false,
            })),
          ].sort((first, second) => second.visibility - first.visibility);
          const scaleMaximum = Math.max(...rows.map((row) => row.visibility)) * 1.12;
          return (
            <div className={styles.rows}>
              {rows.map((row) => (
                <div key={row.name} className={styles.row}>
                  <span className={classNames(styles.name, row.isClient && styles.client)}>{row.name}</span>
                  <ProgressBar
                    value={(row.visibility / scaleMaximum) * 100}
                    color={row.isClient ? 'ink' : 'border-strong'}
                    thickness="heavy"
                    label={`${row.name} visibility`}
                  />
                  <span className={styles.value}>{row.visibility}%</span>
                  <DeltaBadge value={row.change} suffix=" pts" className={styles.change} />
                </div>
              ))}
            </div>
          );
        }}
      </DatasetBoundary>
    </Card>
  );
}
