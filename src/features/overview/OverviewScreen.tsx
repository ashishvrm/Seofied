'use client';

import { useState } from 'react';
import { CardRow, Page } from '@/components/ui';
import { useDatasetQuery } from '@/data/hooks/useDatasetQueries';
import { overviewSummaryDataset } from '@/domain/datasets/overviewDatasets';
import { ShareProjectDialog } from '@/features/sharing/ShareProjectDialog';
import { useActiveClient } from '@/features/workspace/ActiveClientProvider';
import { useWorkspace } from '@/features/workspace/WorkspaceProvider';
import { formatRelativeTimeInline } from '@/lib/format/formatters';
import { BackgroundAgentsCard } from './components/BackgroundAgentsCard';
import { CompetitorComparisonCard } from './components/CompetitorComparisonCard';
import { GoalsCard } from './components/GoalsCard';
import { HeadlineKpis } from './components/HeadlineKpis';
import { OverviewHero } from './components/OverviewHero';
import { RecommendationCards } from './components/RecommendationCards';
import { StrengthsCard } from './components/StrengthsCard';
import { TrafficCard } from './components/TrafficCard';
import { VisibilityCard } from './components/VisibilityCard';
import { WhatChangedCard } from './components/WhatChangedCard';
import styles from './OverviewScreen.module.scss';

/** A client's Home: the headline, what to do next, the key numbers and what moved them. */
export function OverviewScreen() {
  const client = useActiveClient();
  const { permissions } = useWorkspace();
  const [isShareOpen, setShareOpen] = useState(false);
  const summary = useDatasetQuery(overviewSummaryDataset, client.id).data;

  return (
    <Page>
      <OverviewHero client={client} onShare={() => setShareOpen(true)} />
      <RecommendationCards clientId={client.id} canEdit={permissions.canEditClientData} />
      <HeadlineKpis clientId={client.id} />
      <CardRow>
        <VisibilityCard clientId={client.id} />
        <WhatChangedCard clientId={client.id} />
      </CardRow>
      <CardRow>
        <StrengthsCard clientId={client.id} />
        <TrafficCard clientId={client.id} />
        <GoalsCard clientId={client.id} />
      </CardRow>
      <div className={styles.twoColumns}>
        <CompetitorComparisonCard clientId={client.id} />
        <BackgroundAgentsCard clientId={client.id} />
      </div>
      <footer className={styles.footer}>
        <span>Seofied</span>
        <span>
          {client.name}
          {summary ? ` · data as of ${formatRelativeTimeInline(summary.refreshedAt)}` : ''}
        </span>
      </footer>
      <ShareProjectDialog client={client} isOpen={isShareOpen} onClose={() => setShareOpen(false)} />
    </Page>
  );
}
