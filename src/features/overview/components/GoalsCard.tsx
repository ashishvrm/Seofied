'use client';

import { DatasetBoundary } from '@/components/data/DatasetBoundary';
import { AccentedText, Badge, Card, CardHeader, ProgressBar } from '@/components/ui';
import { overviewGoalsDataset, type Goal } from '@/domain/datasets/overviewDatasets';
import { formatMetric } from '@/lib/format/formatters';
import type { PaletteColor } from '@/lib/ui/paletteColor';
import { goalsHeadline } from '../overviewHeadlines';
import styles from './GoalsCard.module.scss';

const STATUS: Record<Goal['status'], { label: string; color: PaletteColor }> = {
  on_track: { label: 'On track', color: 'success' },
  at_risk: { label: 'At risk', color: 'chart-4' },
  needs_fixes: { label: 'Needs fixes', color: 'chart-5' },
};

/** Progress toward this quarter's goals. */
export function GoalsCard({ clientId }: { clientId: string }) {
  return (
    <Card grow={1} basis={300}>
      <DatasetBoundary definition={overviewGoalsDataset} ownerId={clientId}>
        {({ period, items }) => (
          <>
            <CardHeader title={`${period} goals`} headline={<AccentedText {...goalsHeadline(items)} />} />
            {items.map((goal) => {
              const status = STATUS[goal.status];
              return (
                <div key={goal.title} className={styles.goal}>
                  <div className={styles.goalTop}>
                    <span className={styles.goalTitle}>{goal.title}</span>
                    <Badge color={status.color}>{status.label}</Badge>
                  </div>
                  <ProgressBar value={(goal.current / goal.target) * 100} color={status.color} label={goal.title} thickness="thick" />
                  <div className={styles.goalNumbers}>
                    <span>Now {formatMetric(goal.current, goal.format)}</span>
                    <span>Target {formatMetric(goal.target, goal.format)}</span>
                  </div>
                </div>
              );
            })}
          </>
        )}
      </DatasetBoundary>
    </Card>
  );
}
