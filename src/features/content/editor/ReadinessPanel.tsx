import { RadarChart } from '@/components/charts';
import { AiInsight, CardTitle, ProgressBar, ScoreRing, Text } from '@/components/ui';
import type { ReadinessReport } from '@/domain/content/ContentReadinessAnalyzer';
import { formatNumber } from '@/lib/format/formatters';
import { ReadinessChecklist } from '../components/ReadinessChecklist';
import { READY_TO_PUBLISH_SCORE, readinessColor } from '../readinessColor';
import { classNames } from '@/lib/ui/classNames';
import styles from './EditorPanels.module.scss';

const EMPTY_REPORT: ReadinessReport = { score: 0, wordCount: 0, checks: [], dimensions: [] };

/** The live score beside the draft: overall, length, five dimensions and the checklist. */
export function ReadinessPanel({ report, targetWordCount }: { report: ReadinessReport | null; targetWordCount: number }) {
  const { score, wordCount, checks, dimensions } = report ?? EMPTY_REPORT;
  return (
    <aside className={classNames(styles.panel, styles.end)} aria-label="Content score">
      <div className={styles.scoreHeader}>
        <ScoreRing score={score} color={readinessColor(score)} label="Content score" />
        <div>
          <CardTitle>Content score</CardTitle>
          <Text variant="caption">Six checks, live as you write. {READY_TO_PUBLISH_SCORE}+ is ready to publish.</Text>
        </div>
      </div>
      <section className={styles.section}>
        <div className={styles.split}>
          <Text variant="label">{`${formatNumber(wordCount)} words`}</Text>
          <Text variant="caption">{`target ${formatNumber(targetWordCount)}`}</Text>
        </div>
        <ProgressBar value={(wordCount / targetWordCount) * 100} color="chart-3" label="Length against target" />
      </section>
      {dimensions.length ? (
        <>
          <RadarChart
            axes={dimensions.map((dimension) => dimension.name)}
            series={[
              { name: 'This draft', color: 'chart-3', values: dimensions.map((dimension) => dimension.score) },
              { name: 'Ready to publish', color: 'chart-4', values: dimensions.map(() => READY_TO_PUBLISH_SCORE), style: 'dashed' },
            ]}
            size={240}
          />
          <section className={styles.section}>
            {dimensions.map((dimension) => (
              <div key={dimension.name} className={styles.dimension}>
                <div className={styles.split}>
                  <Text variant="label">{dimension.name}</Text>
                  <Text variant="caption">{dimension.score}</Text>
                </div>
                <ProgressBar value={dimension.score} color={readinessColor(dimension.score)} thickness="thin" />
                {dimension.score < READY_TO_PUBLISH_SCORE ? <Text variant="caption">{dimension.advice}</Text> : null}
              </div>
            ))}
          </section>
        </>
      ) : null}
      <section className={styles.section}>
        <Text variant="eyebrow">Checklist</Text>
        {checks.length ? <ReadinessChecklist checks={checks} /> : <Text variant="caption">Start writing to run the checks.</Text>}
      </section>
      <AiInsight>Try the ✦ buttons above: each one fixes a checklist item. Select text and use B / I / H2 to format.</AiInsight>
    </aside>
  );
}
