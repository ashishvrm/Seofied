'use client';

import { ButtonLink, Card, CardHeader, CardRow, ScoreRing, Text } from '@/components/ui';
import { routes } from '@/domain/navigation/routes';
import { findPlaceholders } from '@/domain/writer/articlePlan';
import { formatNumber } from '@/lib/format/formatters';
import { ReadinessChecklist } from '../../components/ReadinessChecklist';
import { readinessColor } from '../../readinessColor';
import { useReadinessReport } from '../../useReadinessReport';
import type { ArticleWriter } from '../useArticleWriter';
import styles from './WriterSteps.module.scss';
import { useActiveClient } from '../../../workspace/ActiveClientProvider';

/** How ready the draft is to publish, what still needs a human, and where to finish it. */
export function ReviewStep({ writer }: { writer: ArticleWriter }) {
  const client = useActiveClient();
  const targetWordCount = writer.sections.reduce((sum, section) => sum + section.targetWords, 0);
  const report = useReadinessReport({ targetKeyword: writer.topic?.keyword ?? '', targetWordCount }, writer.articleHtml);
  const placeholders = findPlaceholders(writer.articleHtml);

  return (
    <CardRow align="start">
      <Card grow={1} basis={300}>
        <div className={styles.score}>
          <ScoreRing score={report?.score ?? 0} color={readinessColor(report?.score ?? 0)} size="lg" label="Content score" />
          <Text variant="label">Content score</Text>
          <Text variant="caption">{report ? `${formatNumber(report.wordCount)} words` : 'Write the draft first.'}</Text>
        </div>
        {report ? (
          <ul className={styles.dimensions}>
            {report.dimensions.map((dimension) => (
              <li key={dimension.name} className={styles.dimension}>
                <span>{dimension.name}</span>
                <span className={styles.dimensionScore}>{dimension.score}</span>
              </li>
            ))}
          </ul>
        ) : null}
      </Card>
      <Card grow={2} basis={420}>
        <CardHeader title="Before you publish" />
        {report ? <ReadinessChecklist checks={report.checks} /> : null}
        <Text variant="label">Facts to fill in</Text>
        {placeholders.length ? (
          <ul className={styles.researchList}>
            {placeholders.map((placeholder) => (
              <li key={placeholder}>{placeholder}</li>
            ))}
          </ul>
        ) : (
          <Text variant="caption">No placeholders left. Still check every number, claim and source against a reliable reference.</Text>
        )}
        <div className={styles.reviewActions}>
          <ButtonLink href={routes.clientScreen(client, 'content')}>Open Content board</ButtonLink>
          {writer.contentSlug ? (
            <ButtonLink variant="primary" href={routes.clientScreen(client, 'content', { open: writer.contentSlug })}>
              Open in editor
            </ButtonLink>
          ) : null}
        </div>
      </Card>
    </CardRow>
  );
}
