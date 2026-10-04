'use client';

import { RadarChart } from '@/components/charts';
import { DatasetBoundary } from '@/components/data/DatasetBoundary';
import { AccentedText, Card, CardHeader } from '@/components/ui';
import { overviewStrengthsDataset } from '@/domain/datasets/overviewDatasets';
import { strengthsHeadline } from '../overviewHeadlines';

/** The client's scores per area against its main competitor and the industry median. */
export function StrengthsCard({ clientId }: { clientId: string }) {
  return (
    <Card grow={1.3} basis={420}>
      <DatasetBoundary definition={overviewStrengthsDataset} ownerId={clientId}>
        {(strengths) => (
          <>
            <CardHeader title="Strengths at a glance" headline={<AccentedText {...strengthsHeadline(strengths)} />} />
            <RadarChart
              axes={strengths.axes}
              size={300}
              series={[
                { name: 'You', color: 'chart-1', values: strengths.client },
                { name: strengths.competitor.name, color: 'chart-4', values: strengths.competitor.values },
                { name: strengths.benchmark.name, color: 'muted', values: strengths.benchmark.values, style: 'dashed' },
              ]}
            />
          </>
        )}
      </DatasetBoundary>
    </Card>
  );
}
