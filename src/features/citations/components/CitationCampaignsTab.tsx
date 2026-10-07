'use client';

import { useState } from 'react';
import { Badge, Button, Card, CardHeader, EmptyState, StackedBar, Text } from '@/components/ui';
import {
  CAMPAIGN_DIRECTORY_STATUS_INFO,
  CAMPAIGN_STATUS_INFO,
  CAMPAIGN_TYPE_LABELS,
  campaignProgress,
  type CampaignStatus,
  type CitationCampaign,
} from '@/domain/citations/citations';
import { directoryOf } from '@/domain/citations/directoryCatalog';
import { formatShortDate } from '@/lib/format/formatters';
import { classNames } from '@/lib/ui/classNames';
import styles from './CitationCampaignsTab.module.scss';

type CitationCampaignsTabProps = {
  campaigns: readonly CitationCampaign[];
  canEdit: boolean;
  onNewCampaign: () => void;
  onSetStatus: (campaignId: string, status: CampaignStatus) => void;
};

/** Campaigns that get a location listed or cleaned up, with each directory's progress. */
export function CitationCampaignsTab({ campaigns, canEdit, onNewCampaign, onSetStatus }: CitationCampaignsTabProps) {
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const selected = campaigns.find((campaign) => campaign.id === selectedId) ?? campaigns[0];

  if (!selected) {
    return (
      <Card>
        <EmptyState
          message="No campaigns yet. Start one to get a location listed or fix its listings in bulk."
          actionLabel={canEdit ? 'New campaign' : undefined}
          onAction={canEdit ? onNewCampaign : undefined}
        />
      </Card>
    );
  }

  return (
    <div className={styles.layout}>
      <div className={styles.list}>
        {campaigns.map((campaign) => (
          <button
            key={campaign.id}
            type="button"
            className={classNames(styles.campaign, campaign.id === selected.id && styles.selected)}
            aria-pressed={campaign.id === selected.id}
            onClick={() => setSelectedId(campaign.id)}
          >
            <span className={styles.campaignHeader}>
              <span className={styles.campaignName}>{campaign.name}</span>
              <Badge color={CAMPAIGN_STATUS_INFO[campaign.status].color}>{CAMPAIGN_STATUS_INFO[campaign.status].label}</Badge>
            </span>
            <Text variant="caption">
              {campaign.locationName} · {CAMPAIGN_TYPE_LABELS[campaign.type]}
              {campaign.dueDate ? ` · due ${formatShortDate(campaign.dueDate)}` : ''}
            </Text>
            <ProgressSummary campaign={campaign} />
            <Text variant="meta">Owner · {campaign.ownerInitials || '—'}</Text>
          </button>
        ))}
      </div>

      <Card className={styles.detail} as="section" aria-label="Campaign detail">
        <CardHeader
          title="Campaign detail"
          headline={selected.name}
          description={`${campaignProgress(selected).livePercent}% live`}
          action={canEdit ? <CampaignStatusAction campaign={selected} onSetStatus={onSetStatus} /> : undefined}
        />
        <ul className={styles.directories}>
          {[...selected.directories]
            .sort((first, second) => directoryOf(first.directoryKey).name.localeCompare(directoryOf(second.directoryKey).name))
            .map((directory) => (
              <li key={directory.id} className={styles.directory}>
                <span>{directoryOf(directory.directoryKey).name}</span>
                <span className={styles.directoryStatus}>
                  <Text variant="meta">{formatShortDate(directory.updatedAt.slice(0, 10))}</Text>
                  <Badge color={CAMPAIGN_DIRECTORY_STATUS_INFO[directory.status].color}>{CAMPAIGN_DIRECTORY_STATUS_INFO[directory.status].label}</Badge>
                </span>
              </li>
            ))}
        </ul>
      </Card>
    </div>
  );
}

function ProgressSummary({ campaign }: { campaign: CitationCampaign }) {
  const progress = campaignProgress(campaign);
  return (
    <StackedBar
      label={`${campaign.name} progress`}
      segments={[
        { label: 'Live', value: progress.live, color: 'success' },
        { label: 'Submitted', value: progress.submitted, color: 'chart-4' },
        { label: 'To do', value: progress.total - progress.live - progress.submitted, color: 'border-strong' },
      ]}
    />
  );
}

/** The one next step for a campaign: start a draft, finish a running one, or reopen a finished one. */
function CampaignStatusAction({ campaign, onSetStatus }: { campaign: CitationCampaign; onSetStatus: (campaignId: string, status: CampaignStatus) => void }) {
  if (campaign.status === 'draft') {
    return (
      <Button size="sm" variant="primary" onClick={() => onSetStatus(campaign.id, 'in_progress')}>
        Start campaign
      </Button>
    );
  }
  if (campaign.status === 'in_progress') {
    return (
      <Button size="sm" onClick={() => onSetStatus(campaign.id, 'complete')}>
        Mark complete
      </Button>
    );
  }
  return (
    <Button size="sm" variant="ghost" onClick={() => onSetStatus(campaign.id, 'in_progress')}>
      Reopen
    </Button>
  );
}
