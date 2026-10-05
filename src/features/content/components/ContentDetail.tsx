'use client';

import { Badge, Button, Card, CardRow, CardTitle, ScoreRing, Text } from '@/components/ui';
import { CONTENT_STAGES, hasDraft, nextStage, stageLabel, type ContentItem } from '@/domain/content/contentItem';
import { draftExcerpt } from '@/lib/content/parseDraftDocument';
import { formatNumber, formatVolume } from '@/lib/format/formatters';
import { readinessColor } from '../readinessColor';
import { useReadinessReport } from '../useReadinessReport';
import { ReadinessChecklist } from './ReadinessChecklist';
import styles from './ContentDetail.module.scss';

/** What the person can do next with the selected piece. Busy flags show which AI step is running. */
export type ContentDetailActions = {
  canEdit: boolean;
  isBuildingBrief: boolean;
  isWritingDraft: boolean;
  onBuildBrief: () => void;
  onWriteFirstDraft: () => void;
  onOpenEditor: () => void;
  onAdvance: () => void;
};

/** The selected piece: its brief, draft preview and readiness, with the next step. */
export function ContentDetail({ item, actions }: { item: ContentItem; actions: ContentDetailActions }) {
  const report = useReadinessReport(item, item.bodyHtml);
  const score = report?.score ?? item.readinessScore ?? 0;
  const stageColor = CONTENT_STAGES.find((entry) => entry.stage === item.stage)?.color;

  return (
    <CardRow align="start">
      <Card grow={2} basis={480}>
        <div className={styles.meta}>
          <Badge color={stageColor}>{stageLabel(item.stage)}</Badge>
          <Text variant="caption">
            {item.targetKeyword}
            {item.monthlySearches ? ` · ${formatVolume(item.monthlySearches)}/mo` : ''}
          </Text>
        </div>
        <h2 className={styles.title}>{item.title}</h2>
        <BriefSummary item={item} />
        {hasDraft(item) ? (
          <div className={styles.draft}>
            <Text variant="eyebrow">Draft</Text>
            <p className={styles.excerpt}>{draftExcerpt(item.bodyHtml ?? '')}</p>
          </div>
        ) : null}
        <NextSteps item={item} actions={actions} />
      </Card>
      <Card grow={1} basis={300}>
        <div className={styles.scoreHeader}>
          <ScoreRing score={score} color={readinessColor(score)} label="Ready score" />
          <div>
            <CardTitle>Ready score</CardTitle>
            <Text variant="caption">85+ is ready to publish. Updates as you write.</Text>
          </div>
        </div>
        {report ? (
          <ReadinessChecklist checks={report.checks} />
        ) : (
          <Text variant="caption">
            {item.readinessScore ? 'Scored when the draft was last saved. Open the editor to see each check.' : 'Write a draft to see the six checks.'}
          </Text>
        )}
        {report ? <Text variant="caption">{`${formatNumber(report.wordCount)} of ~${formatNumber(item.targetWordCount)} words`}</Text> : null}
      </Card>
    </CardRow>
  );
}

function BriefSummary({ item }: { item: ContentItem }) {
  if (!item.briefOutline.length) {
    return <Text tone="muted">No brief yet. Build one to get an outline, the questions people ask AI assistants and a target length.</Text>;
  }
  return (
    <div className={styles.brief}>
      <div className={styles.briefColumn}>
        <Text variant="eyebrow">Outline</Text>
        <ol className={styles.outline}>
          {item.briefOutline.map((heading, index) => (
            <li key={heading} className={styles.outlineItem}>
              <span className={styles.level}>H2</span>
              <span>
                {index + 1} · {heading}
              </span>
            </li>
          ))}
        </ol>
      </div>
      <div className={styles.briefColumn}>
        <Text variant="eyebrow">What people ask AI assistants</Text>
        {item.briefQuestions.map((question) => (
          <p key={question} className={styles.question}>
            {question}
          </p>
        ))}
        <Text variant="caption">{`Aim for ~${formatNumber(item.targetWordCount)} words`}</Text>
      </div>
    </div>
  );
}

function NextSteps({ item, actions }: { item: ContentItem; actions: ContentDetailActions }) {
  const following = nextStage(item.stage);
  const needsBrief = item.stage === 'idea' && !item.briefOutline.length;
  const canWriteDraft = !hasDraft(item) && item.stage !== 'idea';
  return (
    <div className={styles.actions}>
      <Button variant={canWriteDraft || needsBrief ? 'secondary' : 'primary'} onClick={actions.onOpenEditor}>
        {actions.canEdit ? 'Open editor' : 'Read the draft'}
      </Button>
      {actions.canEdit && needsBrief ? (
        <Button variant="primary" onClick={actions.onBuildBrief} isBusy={actions.isBuildingBrief}>
          ✦ Build the brief
        </Button>
      ) : null}
      {actions.canEdit && canWriteDraft ? (
        <Button variant="primary" onClick={actions.onWriteFirstDraft} isBusy={actions.isWritingDraft}>
          ✦ Write the first draft
        </Button>
      ) : null}
      {actions.canEdit && following && !needsBrief ? (
        <Button variant="ghost" onClick={actions.onAdvance}>
          {following === 'in_review' ? 'Send for review' : `Move to ${stageLabel(following)}`} →
        </Button>
      ) : null}
    </div>
  );
}
