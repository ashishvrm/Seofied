import Link from 'next/link';
import type { ReactNode } from 'react';
import { Badge, Button, ButtonLink, Card, Text } from '@/components/ui';
import type { ClientSummary } from '@/domain/clients/client';
import { FUNNEL_STAGE_LABELS } from '@/domain/funnels/funnelMetrics';
import { routes } from '@/domain/navigation/routes';
import type { TopicEvidence } from '@/domain/topics/topicEvidence';
import { SEARCH_INTENT_LABELS, type TopicNode } from '@/domain/topics/topicMap';
import { formatCompact, formatVolume } from '@/lib/format/formatters';
import { categoryColor } from '@/lib/ui/paletteColor';
import styles from './TopicNodePanel.module.scss';

const STAGE_COLORS = { tofu: categoryColor(0), mofu: categoryColor(1), bofu: categoryColor(2) } as const;

type TopicNodePanelProps = {
  client: ClientSummary;
  node: TopicNode;
  path: readonly TopicNode[];
  evidence: TopicEvidence;
  canEdit: boolean;
  canExpand: boolean;
  isExpanding: boolean;
  isSaving: boolean;
  onExpand: () => void;
  onSaveIdea: () => void;
  onSelect: (nodeId: string) => void;
};

/** Everything about the selected topic: what searchers want, the questions they ask, the client's own data, and next steps. */
export function TopicNodePanel({
  client,
  node,
  path,
  evidence,
  canEdit,
  canExpand,
  isExpanding,
  isSaving,
  onExpand,
  onSaveIdea,
  onSelect,
}: TopicNodePanelProps) {
  const root = path[0] ?? node;
  const hasEvidence = evidence.queries.length + evidence.rankings.length + evidence.content.length > 0;
  return (
    <Card className={styles.panel}>
      <nav className={styles.path} aria-label="Topic path">
        {path.map((step, index) => (
          <span key={step.id} className={styles.pathStep}>
            {index > 0 ? <span aria-hidden="true">›</span> : null}
            {step.id === node.id ? (
              <span className={styles.current}>{step.label}</span>
            ) : (
              <button type="button" className={styles.pathLink} onClick={() => onSelect(step.id)}>
                {step.label}
              </button>
            )}
          </span>
        ))}
      </nav>
      <div className={styles.heading}>
        <h2 className={styles.title}>{node.label}</h2>
        <span className={styles.keyword}>“{node.keyword}”</span>
      </div>
      <div className={styles.badges}>
        <Badge color={STAGE_COLORS[node.stage]}>
          {FUNNEL_STAGE_LABELS[node.stage].short} · {FUNNEL_STAGE_LABELS[node.stage].name}
        </Badge>
        <Badge color="chart-6">{SEARCH_INTENT_LABELS[node.intent]}</Badge>
        <Badge color="muted">Level {node.depth + 1}</Badge>
      </div>
      {node.summary ? <p className={styles.summary}>{node.summary}</p> : null}

      {node.questions.length ? (
        <section className={styles.section}>
          <Text variant="eyebrow">Questions people ask</Text>
          <ul className={styles.questions}>
            {node.questions.map((question) => (
              <li key={question}>{question}</li>
            ))}
          </ul>
        </section>
      ) : null}

      <section className={styles.section}>
        <Text variant="eyebrow">Your data on this topic</Text>
        {hasEvidence ? (
          <>
            {evidence.queries.length ? (
              <EvidenceList title="Search Console queries">
                {evidence.queries.map((query) => (
                  <li key={query.query} className={styles.evidenceRow}>
                    <span>{query.query}</span>
                    <span className={styles.numbers}>
                      {formatCompact(query.clicks)} clicks · {formatCompact(query.impressions)} impr.
                    </span>
                  </li>
                ))}
              </EvidenceList>
            ) : null}
            {evidence.rankings.length ? (
              <EvidenceList title="Tracked rankings">
                {evidence.rankings.map((ranking) => (
                  <li key={ranking.keyword} className={styles.evidenceRow}>
                    <span>{ranking.keyword}</span>
                    <span className={styles.numbers}>
                      #{ranking.position} · {formatVolume(ranking.monthlyVolume)}/mo
                    </span>
                  </li>
                ))}
              </EvidenceList>
            ) : null}
            {evidence.content.length ? (
              <EvidenceList title="Content you already have">
                {evidence.content.map((item) => (
                  <li key={item.slug} className={styles.evidenceRow}>
                    <Link href={routes.clientScreen(client, 'content', { open: item.slug })} className={styles.contentLink}>
                      {item.title}
                    </Link>
                    <span className={styles.numbers}>{item.stage}</span>
                  </li>
                ))}
              </EvidenceList>
            ) : null}
          </>
        ) : (
          <Text variant="caption">Nothing yet — no matching queries, tracked keywords or content. That makes it an open opportunity.</Text>
        )}
        <Text variant="caption">AI suggests the topics; numbers here come only from your connected tools.</Text>
      </section>

      {canEdit ? (
        <div className={styles.actions}>
          {canExpand ? (
            <Button onClick={onExpand} isBusy={isExpanding}>
              ✦ Expand
            </Button>
          ) : null}
          <Button onClick={onSaveIdea} isBusy={isSaving}>
            Save as content idea
          </Button>
          <ButtonLink variant="primary" href={routes.clientScreen(client, 'writer', { topic: node.label, keyword: node.keyword, group: root.label })}>
            ✦ Write with AI →
          </ButtonLink>
        </div>
      ) : null}
    </Card>
  );
}

function EvidenceList({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div className={styles.evidence}>
      <Text variant="caption">{title}</Text>
      <ul className={styles.evidenceList}>{children}</ul>
    </div>
  );
}
