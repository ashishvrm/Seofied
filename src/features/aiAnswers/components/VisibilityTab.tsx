'use client';

import { useState } from 'react';
import { RadarChart, TrendChart } from '@/components/charts';
import { Badge, Button, Card, CardHeader, CardRow, CardTitle, DeltaBadge, ProgressBar, StackedBar, Text } from '@/components/ui';
import type { DatasetValue } from '@/domain/datasets/DatasetDefinition';
import type { AnswerSentiment, aiVisibilityDataset, TrackedAnswer } from '@/domain/datasets/aiAnswerDatasets';
import { formatNumber } from '@/lib/format/formatters';
import { classNames } from '@/lib/ui/classNames';
import type { PaletteColor } from '@/lib/ui/paletteColor';
import { SERIES_COLORS } from '../aiAnswerColors';
import styles from './VisibilityTab.module.scss';

type Visibility = DatasetValue<typeof aiVisibilityDataset>;

const SENTIMENT_COLORS: Record<AnswerSentiment, PaletteColor> = { positive: 'success', neutral: 'border-strong', mixed: 'chart-4', negative: 'danger' };
const SHARE_SCALE_MAX = 40;

type VisibilityTabProps = {
  visibility: Visibility;
  pendingQuestions: readonly string[];
  canEdit: boolean;
  onImproveAnswer: (answer: TrackedAnswer) => void;
  onCloseGap: (gap: Visibility['gaps'][number]) => void;
};

/** Share of voice by assistant and over time, how AI describes the client, and what it says to real questions. */
export function VisibilityTab({ visibility, pendingQuestions, canEdit, onImproveAnswer, onCloseGap }: VisibilityTabProps) {
  const [openQuestion, setOpenQuestion] = useState<string | null>(null);
  return (
    <>
      <div className={styles.assistants}>
        {visibility.assistants.map((assistant) => (
          <Card key={assistant.name} padding="compact">
            <Text variant="label">{assistant.name}</Text>
            <div className={styles.assistantValue}>
              <span className={styles.share}>{assistant.share}%</span>
              <DeltaBadge value={assistant.change} suffix=" pts" />
            </div>
            <ProgressBar value={(assistant.share / SHARE_SCALE_MAX) * 100} thickness="thin" label={`${assistant.name} share of voice`} />
          </Card>
        ))}
      </div>

      <CardRow>
        <Card grow={1} basis={360}>
          <CardHeader title="By assistant" headline={visibility.assistantComparison.headline} />
          <RadarChart
            axes={visibility.assistants.map((assistant) => assistant.name.replace('Google ', ''))}
            series={visibility.assistantComparison.series.map((series, index) => ({
              name: series.name,
              color: SERIES_COLORS[index],
              values: series.values,
              style: index > 1 ? 'dashed' : 'solid',
            }))}
            maximum={50}
            size={300}
            insight={visibility.assistantComparison.note}
          />
        </Card>
        <Card grow={1.3} basis={420}>
          <CardHeader title="Share of voice over time" headline={visibility.shareTrend.headline} />
          <TrendChart
            series={visibility.shareTrend.series.map((series, index) => ({
              name: series.name,
              color: SERIES_COLORS[index],
              values: series.values,
              filled: index === 0,
              weight: index > 1 ? 'thin' : undefined,
            }))}
            labels={visibility.months}
            format={{ suffix: '%' }}
            height={200}
          />
        </Card>
      </CardRow>

      <Card>
        <div className={styles.sentimentHeader}>
          <CardTitle>How AI describes you</CardTitle>
          <Text variant="caption">{`${formatNumber(visibility.sentiment.mentions)} mentions`}</Text>
        </div>
        <StackedBar
          label="Sentiment of AI mentions"
          valueSuffix="%"
          segments={[
            { label: 'Positive', value: visibility.sentiment.positive, color: 'success' },
            { label: 'Neutral', value: visibility.sentiment.neutral, color: 'border-strong' },
            { label: 'Negative', value: visibility.sentiment.negative, color: 'danger' },
          ]}
        />
      </Card>

      <CardRow align="start">
        <Card padding="list" stacked={false} grow={2} basis={520}>
          <div className={styles.listHeader}>
            <CardTitle>What AI says when people ask…</CardTitle>
            <Text variant="caption">Tap a question to read the answer</Text>
          </div>
          {visibility.answers.map((answer) => (
            <AnswerRow
              key={answer.question}
              answer={answer}
              assistantCount={visibility.assistants.length}
              isOpen={openQuestion === answer.question}
              onToggle={() => setOpenQuestion((current) => (current === answer.question ? null : answer.question))}
              canEdit={canEdit}
              onImprove={() => onImproveAnswer(answer)}
            />
          ))}
          {pendingQuestions.map((question) => (
            <div key={question} className={styles.pendingRow}>
              <span className={styles.question}>{question}</span>
              <Text variant="caption">Waiting for the first answers</Text>
            </div>
          ))}
        </Card>
        <Card grow={1} basis={300}>
          <CardHeader title="Where AI sends people to competitors" />
          <ul className={styles.gaps}>
            {visibility.gaps.map((gap) => (
              <li key={gap.topic} className={styles.gap}>
                <span className={styles.gapTopic}>{gap.topic}</span>
                <Text variant="caption">{gap.detail}</Text>
                {canEdit ? (
                  <Button size="sm" onClick={() => onCloseGap(gap)}>
                    {gap.action}
                  </Button>
                ) : null}
              </li>
            ))}
          </ul>
        </Card>
      </CardRow>
    </>
  );
}

type AnswerRowProps = { answer: TrackedAnswer; assistantCount: number; isOpen: boolean; onToggle: () => void; canEdit: boolean; onImprove: () => void };

function AnswerRow({ answer, assistantCount, isOpen, onToggle, canEdit, onImprove }: AnswerRowProps) {
  return (
    <div className={styles.answer}>
      <button type="button" className={styles.answerSummary} onClick={onToggle} aria-expanded={isOpen}>
        <span className={styles.question}>{answer.question}</span>
        <span className={styles.dots} title="Assistants that mention you" aria-label={`Mentioned by ${answer.mentionedBy} of ${assistantCount} assistants`}>
          {Array.from({ length: assistantCount }, (_, index) => (
            <span key={index} className={classNames(styles.dot, index < answer.mentionedBy && styles.dotOn)} />
          ))}
        </span>
        <span className={styles.placement}>{answer.placement}</span>
        <Badge color={SENTIMENT_COLORS[answer.sentiment]}>{answer.sentiment.charAt(0).toUpperCase() + answer.sentiment.slice(1)}</Badge>
        <span className={styles.chevron} aria-hidden="true">
          {isOpen ? '−' : '+'}
        </span>
      </button>
      {isOpen ? (
        <div className={styles.answerBody}>
          <Text variant="caption">{answer.assistant} · today</Text>
          <p className={styles.answerText}>
            {answer.answerBefore}
            <mark className={styles.mention}>{answer.mention}</mark>
            {answer.answerAfter}
          </p>
          <div className={styles.answerFooter}>
            <Text variant="caption">
              Most recommended: <strong>{answer.mostRecommended}</strong>
            </Text>
            {canEdit ? (
              <Button size="sm" variant="primary" onClick={onImprove}>
                Improve this answer
              </Button>
            ) : null}
          </div>
        </div>
      ) : null}
    </div>
  );
}
