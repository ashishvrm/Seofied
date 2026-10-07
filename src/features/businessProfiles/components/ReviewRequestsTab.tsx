'use client';

import Link from 'next/link';
import { useState } from 'react';
import {
  Badge,
  Button,
  Card,
  CardHeader,
  CardRow,
  DataTable,
  Field,
  FilterChips,
  FormError,
  Text,
  TextArea,
  TextInput,
  type DataTableColumn,
} from '@/components/ui';
import {
  CHANNEL_LABELS,
  conversionRate,
  messageProblem,
  previewMessage,
  REQUEST_STATUS_INFO,
  REVIEW_REQUEST_CHANNELS,
  TIMING_LABELS,
  type ReviewRequestCampaign,
  type ReviewRequestChannel,
  type ReviewRequestStatus,
  type ReviewRequestTiming,
} from '@/domain/businessProfiles/reviewRequests';
import { formatNumber } from '@/lib/format/formatters';
import type { useBusinessProfileActions } from '../useBusinessProfileActions';
import styles from './ReviewRequestsTab.module.scss';

type BusinessProfileActions = ReturnType<typeof useBusinessProfileActions>;

const TIMINGS = Object.keys(TIMING_LABELS) as ReviewRequestTiming[];
const percent = (part: number, whole: number) => (whole ? `${Math.round((part / whole) * 100)}%` : '—');

type ReviewRequestsTabProps = {
  campaigns: readonly ReviewRequestCampaign[];
  businessName: string;
  canEdit: boolean;
  actions: BusinessProfileActions;
};

/** Campaigns asking recent customers for a review, how each converts, and a composer for a new one. */
export function ReviewRequestsTab({ campaigns, businessName, canEdit, actions }: ReviewRequestsTabProps) {
  const columns: DataTableColumn<ReviewRequestCampaign>[] = [
    { key: 'name', header: 'Campaign', width: 'minmax(200px, 1.6fr)', render: (campaign) => <span className={styles.name}>{campaign.name}</span> },
    { key: 'channel', header: 'Channel', width: '80px', render: (campaign) => CHANNEL_LABELS[campaign.channel] },
    {
      key: 'status',
      header: 'Status',
      width: '90px',
      render: (campaign) => <Badge color={REQUEST_STATUS_INFO[campaign.status].color}>{REQUEST_STATUS_INFO[campaign.status].label}</Badge>,
    },
    { key: 'sent', header: 'Sent', width: '70px', align: 'end', render: (campaign) => formatNumber(campaign.sent) },
    { key: 'opened', header: 'Opened', width: '70px', align: 'end', render: (campaign) => percent(campaign.opened, campaign.sent) },
    { key: 'clicked', header: 'Clicked', width: '70px', align: 'end', render: (campaign) => percent(campaign.clicked, campaign.sent) },
    {
      key: 'gained',
      header: 'New reviews',
      width: '96px',
      align: 'end',
      render: (campaign) => <span className={styles.name}>{formatNumber(campaign.reviewsGained)}</span>,
    },
    { key: 'conversion', header: 'Conversion', width: '90px', align: 'end', render: (campaign) => `${conversionRate(campaign).toFixed(1)}%` },
    {
      key: 'actions',
      header: '',
      label: 'Actions',
      width: '100px',
      align: 'end',
      render: (campaign) => (canEdit ? <StatusAction campaign={campaign} onSetStatus={actions.setReviewRequestStatus} /> : null),
    },
  ];

  return (
    <>
      <Card padding="list" stacked={false}>
        <div className={styles.header}>
          <CardHeader
            title="Review request campaigns"
            description={`${formatNumber(campaigns.reduce((sum, campaign) => sum + campaign.reviewsGained, 0))} reviews gained from requests so far`}
          />
        </div>
        <DataTable
          label="Review request campaigns"
          columns={columns}
          rows={campaigns}
          rowKey={(campaign) => campaign.id}
          minWidth={900}
          emptyMessage="No campaigns yet."
        />
      </Card>
      {canEdit ? <ReviewRequestComposer businessName={businessName} actions={actions} /> : null}
    </>
  );
}

function StatusAction({ campaign, onSetStatus }: { campaign: ReviewRequestCampaign; onSetStatus: (campaignId: string, status: ReviewRequestStatus) => void }) {
  if (campaign.status === 'active') {
    return (
      <Button size="sm" variant="ghost" onClick={() => onSetStatus(campaign.id, 'paused')}>
        Pause
      </Button>
    );
  }
  return (
    <Button size="sm" onClick={() => onSetStatus(campaign.id, 'active')}>
      {campaign.status === 'draft' ? 'Launch' : 'Resume'}
    </Button>
  );
}

const DEFAULT_MESSAGE = (businessName: string) =>
  `Hi {first name}, thanks for visiting ${businessName}. Would you take 30 seconds to share how it went? {review link}`;

function ReviewRequestComposer({ businessName, actions }: { businessName: string; actions: BusinessProfileActions }) {
  const [name, setName] = useState('');
  const [channel, setChannel] = useState<ReviewRequestChannel>('email');
  const [message, setMessage] = useState(() => DEFAULT_MESSAGE(businessName));
  const [timing, setTiming] = useState<ReviewRequestTiming>('two_hours_after_visit');
  const [error, setError] = useState('');

  const save = (status: ReviewRequestStatus) => {
    if (!name.trim()) return setError('Name the campaign, like “After-visit email · Brooklyn”.');
    const problem = messageProblem(message, channel);
    if (problem) return setError(problem);
    setError('');
    actions.createReviewRequest({ name: name.trim(), channel, message, timing }, status, {
      onDone: () => {
        setName('');
        setMessage(DEFAULT_MESSAGE(businessName));
      },
    });
  };

  return (
    <CardRow align="start">
      <Card grow={1.4} basis={420}>
        <CardHeader title="New campaign" />
        <Field label="Campaign name">
          <TextInput appearance="pill" value={name} onChange={(event) => setName(event.target.value)} placeholder="After-visit email · Brooklyn" />
        </Field>
        <Text variant="label">Channel</Text>
        <FilterChips
          label="Channel"
          options={REVIEW_REQUEST_CHANNELS.map((value) => ({ value, label: CHANNEL_LABELS[value] }))}
          value={channel}
          onChange={setChannel}
        />
        <Field label="Message · personalize with {first name} and {review link}" hint={`${message.length} characters`}>
          <TextArea value={message} onChange={(event) => setMessage(event.target.value)} rows={4} />
        </Field>
        <Text variant="label">When to send</Text>
        <FilterChips label="When to send" options={TIMINGS.map((value) => ({ value, label: TIMING_LABELS[value] }))} value={timing} onChange={setTiming} />
        <FormError>{error}</FormError>
        <div className={styles.composerActions}>
          <Text variant="caption">
            Recipients come from visits synced from your CRM — <Link href={actions.integrationsHref}>connect HubSpot or Salesforce</Link>. Opt-outs are
            respected.
          </Text>
          <span className={styles.buttons}>
            <Button size="sm" onClick={() => save('draft')} disabled={actions.isSaving.reviewRequest}>
              Save draft
            </Button>
            <Button size="sm" variant="primary" onClick={() => save('active')} isBusy={actions.isSaving.reviewRequest}>
              Launch campaign
            </Button>
          </span>
        </div>
      </Card>
      <Card grow={1} basis={280} tone="inset">
        <CardHeader title="Preview" description={`${businessName} · ${CHANNEL_LABELS[channel]}`} />
        <p className={styles.preview}>{previewMessage(message)}</p>
      </Card>
    </CardRow>
  );
}
