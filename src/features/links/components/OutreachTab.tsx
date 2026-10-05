'use client';

import { useSearchParams } from 'next/navigation';
import { useState } from 'react';
import { Badge, Button, Card, FilterChips, StatTile, StatTileRow, Text, TextArea } from '@/components/ui';
import type { CampaignStats } from '@/domain/datasets/linkDatasets';
import { campaignNames, OUTREACH_STAGE_INFO, OUTREACH_STAGES, shiftStage, type OutreachProspect, type OutreachStage } from '@/domain/links/outreachProspect';
import { formatRelativeTime } from '@/lib/format/formatters';
import { classNames } from '@/lib/ui/classNames';
import { cssVariables } from '@/lib/ui/cssVariables';
import { paletteColorValue } from '@/lib/ui/paletteColor';
import styles from './OutreachTab.module.scss';

export type OutreachActions = {
  canEdit: boolean;
  isFindingProspects: boolean;
  onFindProspects: (campaignName: string) => void;
  onMove: (prospect: OutreachProspect, stage: OutreachStage) => void;
  onDraftFollowUp: (prospect: OutreachProspect) => Promise<string | null>;
  onMarkSent: (prospect: OutreachProspect, email: string) => void;
};

type OutreachTabProps = { prospects: readonly OutreachProspect[]; stats: readonly CampaignStats[]; actions: OutreachActions };

/** Link-building campaigns as a pipeline: prospects → contacted → replied → negotiating → won. `?campaign=` opens one directly. */
export function OutreachTab({ prospects, stats, actions }: OutreachTabProps) {
  const campaigns = [...new Set([...stats.map((campaign) => campaign.campaign), ...campaignNames(prospects)])];
  const linkedCampaign = useSearchParams().get('campaign');
  const [campaign, setCampaign] = useState(campaigns.find((name) => name === linkedCampaign) ?? campaigns[0] ?? '');
  const inCampaign = prospects.filter((prospect) => prospect.campaignName === campaign);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const selected = inCampaign.find((prospect) => prospect.id === selectedId) ?? inCampaign[0] ?? null;
  const campaignStats = stats.find((entry) => entry.campaign === campaign);

  return (
    <>
      <div className={styles.toolbar}>
        <FilterChips
          options={campaigns.map((name) => ({ value: name, label: name, count: prospects.filter((prospect) => prospect.campaignName === name).length }))}
          value={campaign}
          onChange={(name) => {
            setCampaign(name);
            setSelectedId(null);
          }}
          label="Campaign"
        />
        {actions.canEdit ? (
          <Button variant="primary" onClick={() => actions.onFindProspects(campaign)} disabled={actions.isFindingProspects || !campaign}>
            ✦ Find prospects
          </Button>
        ) : null}
      </div>

      <StatTileRow>
        <StatTile label="Prospects" value={inCampaign.length} />
        <StatTile label="Emails sent" value={campaignStats?.sent ?? '—'} />
        <StatTile label="Opened" value={campaignStats ? `${campaignStats.openRate}%` : '—'} />
        <StatTile label="Replied" value={campaignStats ? `${campaignStats.replyRate}%` : '—'} />
        <StatTile label="Links won" value={inCampaign.filter((prospect) => prospect.stage === 'won').length} tone="success" />
      </StatTileRow>

      <div className={styles.board}>
        {OUTREACH_STAGES.map((stage) => {
          const column = inCampaign.filter((prospect) => prospect.stage === stage);
          const info = OUTREACH_STAGE_INFO[stage];
          return (
            <section key={stage} className={styles.column} style={cssVariables({ '--stage-color': paletteColorValue(info.color) })} aria-label={info.label}>
              <div className={styles.columnHeader}>
                <span className={styles.stageName}>{info.label}</span>
                <span className={styles.count}>{column.length}</span>
              </div>
              {column.map((prospect) => (
                <button
                  key={prospect.id}
                  type="button"
                  className={classNames(styles.prospect, prospect.id === selected?.id && styles.selected)}
                  aria-pressed={prospect.id === selected?.id}
                  onClick={() => setSelectedId(prospect.id)}
                >
                  <span className={styles.prospectHeader}>
                    <span className={styles.prospectDomain}>{prospect.domain}</span>
                    <span className={styles.authority}>{prospect.authority}</span>
                  </span>
                  <span className={styles.contact}>{prospect.contact || 'No contact yet'}</span>
                  <span className={styles.activity}>{prospect.lastActivity}</span>
                </button>
              ))}
              {column.length === 0 ? <span className={styles.empty}>Empty</span> : null}
            </section>
          );
        })}
      </div>

      {selected ? <ProspectDetail key={selected.id} prospect={selected} actions={actions} /> : null}
    </>
  );
}

function ProspectDetail({ prospect, actions }: { prospect: OutreachProspect; actions: OutreachActions }) {
  const [email, setEmail] = useState('');
  const [isDrafting, setIsDrafting] = useState(false);
  const info = OUTREACH_STAGE_INFO[prospect.stage];
  const previous = shiftStage(prospect.stage, -1);
  const next = shiftStage(prospect.stage, 1);

  const draft = async () => {
    setIsDrafting(true);
    const text = await actions.onDraftFollowUp(prospect);
    setIsDrafting(false);
    if (text) setEmail(text);
  };

  return (
    <Card>
      <div className={styles.detailHeader}>
        <span className={styles.detailTitle}>
          <span className={styles.detailDomain}>{prospect.domain}</span>
          <Badge color={info.color}>{info.label}</Badge>
        </span>
        <Text variant="caption">
          {prospect.contact || 'No contact yet'} · authority {prospect.authority}
        </Text>
      </div>
      <Text variant="caption">
        Last activity: {prospect.lastActivity || 'none'} · {formatRelativeTime(prospect.lastActivityAt)}
      </Text>
      {actions.canEdit ? (
        <>
          <div className={styles.emailHeader}>
            <Text variant="label">Next email</Text>
            <Button size="sm" onClick={draft} disabled={isDrafting}>
              {isDrafting ? 'Drafting…' : email ? '✦ Redraft' : '✦ Draft with AI'}
            </Button>
          </div>
          <TextArea
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            rows={6}
            maxLength={2000}
            placeholder={`Write to ${prospect.contact.split('·')[0].trim() || prospect.domain}, or let AI draft it from where the conversation stands.`}
            aria-label={`Email to ${prospect.domain}`}
          />
          <div className={styles.detailActions}>
            <Button variant="primary" disabled={!email.trim()} onClick={() => actions.onMarkSent(prospect, email)}>
              Copy and mark as sent
            </Button>
            <span className={styles.spacer} />
            {previous ? <Button onClick={() => actions.onMove(prospect, previous)}>← {OUTREACH_STAGE_INFO[previous].label}</Button> : null}
            {next ? <Button onClick={() => actions.onMove(prospect, next)}>{OUTREACH_STAGE_INFO[next].label} →</Button> : null}
          </div>
        </>
      ) : null}
    </Card>
  );
}
