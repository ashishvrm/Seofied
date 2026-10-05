'use client';

import { Badge, Button, Card, DataTable, ProgressBar, Text, type DataTableColumn } from '@/components/ui';
import type { KeywordOpportunity, OpportunityTopic } from '@/domain/datasets/opportunityDatasets';
import { difficultyLabel, estimatedMonthlyGain, INTENT_INFO } from '@/domain/opportunities/keywordOpportunity';
import { formatCompact, formatNumber, formatVolume } from '@/lib/format/formatters';
import { classNames } from '@/lib/ui/classNames';
import styles from './OpportunityLists.module.scss';

export type OpportunityListActions = {
  canEdit: boolean;
  isSelected: (opportunity: KeywordOpportunity) => boolean;
  onToggleSelected: (opportunity: KeywordOpportunity) => void;
  onOpen: (opportunity: KeywordOpportunity) => void;
  onTrack: (opportunity: KeywordOpportunity) => void;
  onPlanContent: (opportunity: KeywordOpportunity) => void;
};

/** The best bets as cards: why each one, the numbers and the next step. */
export function BestBetCards({ opportunities, actions }: { opportunities: readonly KeywordOpportunity[]; actions: OpportunityListActions }) {
  if (!opportunities.length) return <Text tone="muted">No best bets match these filters.</Text>;
  return (
    <div className={styles.cards}>
      {opportunities.map((opportunity) => (
        <Card key={opportunity.keyword} className={classNames(styles.betCard, actions.isSelected(opportunity) && styles.selectedCard)}>
          <div className={styles.cardTop}>
            <Badge color={INTENT_INFO[opportunity.intent].color}>{INTENT_INFO[opportunity.intent].label}</Badge>
            {actions.canEdit ? <SelectBox opportunity={opportunity} actions={actions} /> : null}
          </div>
          <button type="button" className={styles.keywordButton} onClick={() => actions.onOpen(opportunity)}>
            {opportunity.keyword}
          </button>
          <p className={styles.why}>{opportunity.why}</p>
          <dl className={styles.metrics}>
            <div>
              <dt>Searches/mo</dt>
              <dd>{formatNumber(opportunity.monthlyVolume)}</dd>
            </div>
            <div>
              <dt>Difficulty</dt>
              <dd>{difficultyLabel(opportunity.difficulty)}</dd>
            </div>
            <div>
              <dt>You → target</dt>
              <dd>
                {opportunity.position ?? '—'} → Top {opportunity.targetPosition}
              </dd>
            </div>
          </dl>
          <div className={styles.cardFooter}>
            <span className={styles.gain}>+{formatNumber(estimatedMonthlyGain(opportunity))} visits/mo</span>
            {actions.canEdit ? (
              <span className={styles.cardActions}>
                <Button size="sm" onClick={() => actions.onTrack(opportunity)}>
                  Track
                </Button>
                <Button size="sm" variant="primary" onClick={() => actions.onPlanContent(opportunity)}>
                  Plan content
                </Button>
              </span>
            ) : null}
          </div>
        </Card>
      ))}
    </div>
  );
}

/** Keywords where a competitor outranks the client, or the client doesn't rank. */
export function CompetitorGapList({ opportunities, actions }: { opportunities: readonly KeywordOpportunity[]; actions: OpportunityListActions }) {
  return (
    <Card padding="list" stacked={false}>
      <p className={styles.listIntro}>Keywords where a competitor ranks above you — or you don’t rank at all.</p>
      {opportunities.length === 0 ? <p className={styles.listIntro}>No gaps match these filters.</p> : null}
      {opportunities.map((opportunity) => (
        <div key={opportunity.keyword} className={styles.gapRow}>
          <button type="button" className={styles.gapMain} onClick={() => actions.onOpen(opportunity)}>
            <span className={styles.keyword}>{opportunity.keyword}</span>
            <Text variant="caption">
              {INTENT_INFO[opportunity.intent].label} · {formatVolume(opportunity.monthlyVolume)}/mo
            </Text>
          </button>
          <span className={styles.versus}>
            You <strong>{opportunity.position ? `#${opportunity.position}` : '—'}</strong> · them{' '}
            <strong>
              #{opportunity.leader.position} {opportunity.leader.domain}
            </strong>
          </span>
          <Badge color={opportunity.difficulty >= 70 ? 'danger' : 'chart-2'}>{difficultyLabel(opportunity.difficulty)}</Badge>
          <span className={styles.gain}>+{formatNumber(estimatedMonthlyGain(opportunity))}/mo</span>
          {actions.canEdit ? (
            <Button size="sm" onClick={() => actions.onPlanContent(opportunity)}>
              Plan content
            </Button>
          ) : null}
        </div>
      ))}
    </Card>
  );
}

/** Topics with how much of each the client covers. */
export function TopicCards({
  topics,
  canEdit,
  onPlanTopic,
}: {
  topics: readonly OpportunityTopic[];
  canEdit: boolean;
  onPlanTopic: (topic: OpportunityTopic) => void;
}) {
  return (
    <div className={styles.cards}>
      {topics.map((topic) => (
        <Card key={topic.name}>
          <span className={styles.topicName}>{topic.name}</span>
          <Text variant="caption">
            {formatNumber(topic.keywordCount)} keywords · {formatCompact(topic.monthlyVolume)} searches/mo
          </Text>
          <div className={styles.coverage}>
            <div className={styles.coverageHeader}>
              <Text variant="caption">How much of this topic you cover</Text>
              <span className={styles.coverageValue}>{topic.coverage}%</span>
            </div>
            <ProgressBar value={topic.coverage} color={topic.coverage < 20 ? 'danger' : 'ink'} />
          </div>
          <Text variant="caption">{topic.topKeywords.join(' · ')}</Text>
          {canEdit ? (
            <Button size="sm" onClick={() => onPlanTopic(topic)}>
              Plan this topic
            </Button>
          ) : null}
        </Card>
      ))}
    </div>
  );
}

/** Every keyword in a sortable-by-opportunity table with selection. */
export function AllKeywordsTable({ opportunities, actions }: { opportunities: readonly KeywordOpportunity[]; actions: OpportunityListActions }) {
  const columns: DataTableColumn<KeywordOpportunity>[] = [
    ...(actions.canEdit
      ? [
          {
            key: 'select',
            header: '',
            label: 'Select',
            width: '28px',
            render: (opportunity: KeywordOpportunity) => <SelectBox opportunity={opportunity} actions={actions} />,
          },
        ]
      : []),
    {
      key: 'keyword',
      header: 'Keyword',
      width: 'minmax(220px, 2fr)',
      render: (opportunity) => (
        <button type="button" className={styles.keywordLink} onClick={() => actions.onOpen(opportunity)}>
          {opportunity.keyword}
        </button>
      ),
    },
    {
      key: 'intent',
      header: 'Intent',
      width: '130px',
      render: (opportunity) => <Badge color={INTENT_INFO[opportunity.intent].color}>{INTENT_INFO[opportunity.intent].label}</Badge>,
    },
    { key: 'volume', header: 'Searches/mo', width: '100px', align: 'end', render: (opportunity) => formatNumber(opportunity.monthlyVolume) },
    { key: 'difficulty', header: 'Difficulty', width: '80px', render: (opportunity) => difficultyLabel(opportunity.difficulty) },
    { key: 'you', header: 'You', width: '50px', align: 'end', render: (opportunity) => opportunity.position ?? '—' },
    {
      key: 'opportunity',
      header: 'Opportunity',
      width: '130px',
      render: (opportunity) => (
        <span className={styles.score}>
          <ProgressBar value={opportunity.opportunityScore} thickness="thin" />
          <span>{opportunity.opportunityScore}</span>
        </span>
      ),
    },
  ];
  return (
    <Card padding="list" stacked={false}>
      <DataTable
        label="All keyword opportunities"
        columns={columns}
        rows={opportunities}
        rowKey={(opportunity) => opportunity.keyword}
        minWidth={760}
        emptyMessage="No keywords match these filters."
      />
    </Card>
  );
}

function SelectBox({ opportunity, actions }: { opportunity: KeywordOpportunity; actions: OpportunityListActions }) {
  const isSelected = actions.isSelected(opportunity);
  return (
    <button
      type="button"
      role="checkbox"
      aria-checked={isSelected}
      aria-label={`Select ${opportunity.keyword}`}
      className={classNames(styles.checkbox, isSelected && styles.checked)}
      onClick={() => actions.onToggleSelected(opportunity)}
    >
      {isSelected ? '✓' : ''}
    </button>
  );
}
