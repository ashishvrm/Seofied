'use client';

import { Badge, Button, Modal, Text } from '@/components/ui';
import type { KeywordOpportunity } from '@/domain/datasets/opportunityDatasets';
import { difficultyLabel, INTENT_INFO } from '@/domain/opportunities/keywordOpportunity';
import { formatNumber } from '@/lib/format/formatters';
import { classNames } from '@/lib/ui/classNames';
import { cssVariables } from '@/lib/ui/cssVariables';
import styles from './KeywordDrawer.module.scss';

type KeywordDrawerProps = {
  opportunity: KeywordOpportunity | null;
  trendMonths: readonly string[];
  clientDomain: string;
  canEdit: boolean;
  onClose: () => void;
  onTrack: (opportunity: KeywordOpportunity) => void;
  onPlanContent: (opportunity: KeywordOpportunity) => void;
};

/** Everything about one keyword: why it matters, the numbers, demand over a year and who ranks today. */
export function KeywordDrawer({ opportunity, trendMonths, clientDomain, canEdit, onClose, onTrack, onPlanContent }: KeywordDrawerProps) {
  return (
    <Modal isOpen={opportunity !== null} onClose={onClose} label={opportunity?.keyword ?? 'Keyword'} placement="sheet" width="md">
      {opportunity ? (
        <div className={styles.drawer}>
          <div className={styles.header}>
            <div className={styles.heading}>
              <Badge color={INTENT_INFO[opportunity.intent].color}>{INTENT_INFO[opportunity.intent].label}</Badge>
              <h2 className={styles.keyword}>{opportunity.keyword}</h2>
            </div>
            <Button size="sm" variant="ghost" onClick={onClose} aria-label="Close">
              ×
            </Button>
          </div>

          <section className={styles.section}>
            <Text variant="eyebrow">Why this matters</Text>
            <p className={styles.why}>{opportunity.why}</p>
          </section>

          <dl className={styles.facts}>
            <Fact label="Searches/mo" value={formatNumber(opportunity.monthlyVolume)} />
            <Fact label="Difficulty" value={`${difficultyLabel(opportunity.difficulty)} · ${opportunity.difficulty}`} />
            <Fact label="Cost per click" value={`$${opportunity.costPerClick.toFixed(2)}`} />
            <Fact label="You" value={opportunity.position ? `#${opportunity.position}` : 'Not ranking'} />
            <Fact label="Leader" value={`${opportunity.leader.domain} · #${opportunity.leader.position}`} />
            <Fact label="Realistic target" value={`Top ${opportunity.targetPosition}`} />
          </dl>

          <section className={styles.section}>
            <Text variant="eyebrow">Searches over 12 months</Text>
            <TrendBars values={opportunity.monthlyTrend} labels={trendMonths} />
          </section>

          <section className={styles.section}>
            <Text variant="eyebrow">Who ranks today</Text>
            <ol className={styles.results}>
              {opportunity.topResults.map((domain, index) => (
                <li key={`${domain}-${index}`} className={classNames(styles.result, domain === clientDomain && styles.you)}>
                  <span className={styles.rank}>{index + 1}</span>
                  <span>{domain === clientDomain ? `${domain} (you)` : domain}</span>
                </li>
              ))}
            </ol>
          </section>

          {canEdit ? (
            <div className={styles.actions}>
              <Button variant="primary" onClick={() => onPlanContent(opportunity)}>
                Plan content
              </Button>
              <Button onClick={() => onTrack(opportunity)}>Track keyword</Button>
            </div>
          ) : null}
        </div>
      ) : null}
    </Modal>
  );
}

function Fact({ label, value }: { label: string; value: string }) {
  return (
    <div className={styles.fact}>
      <dt>{label}</dt>
      <dd>{value}</dd>
    </div>
  );
}

function TrendBars({ values, labels }: { values: readonly number[]; labels: readonly string[] }) {
  // Bars start from just below the quietest month so seasonal swings are visible.
  const floor = Math.min(...values) * 0.8;
  const range = Math.max(1, Math.max(...values) - floor);
  return (
    <div
      className={styles.bars}
      role="img"
      aria-label={`Monthly searches: ${values.map((value, index) => `${labels[index]} ${formatNumber(value)}`).join(', ')}`}
    >
      {values.map((value, index) => (
        <div key={labels[index] ?? index} className={styles.barColumn}>
          <span className={styles.bar} style={cssVariables({ '--bar-height': `${Math.max(6, ((value - floor) / range) * 100)}%` })} />
          <span className={styles.barLabel}>{labels[index]?.charAt(0)}</span>
        </div>
      ))}
    </div>
  );
}
