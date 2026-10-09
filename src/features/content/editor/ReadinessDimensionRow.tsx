import { Button, ProgressBar, Text, useCopyToClipboard } from '@/components/ui';
import type { ReadinessDimension } from '@/domain/content/ContentReadinessAnalyzer';
import { KEYWORD_IDEA_KIND_LABELS, type ContentInsight } from '@/domain/content/contentInsights';
import { classNames } from '@/lib/ui/classNames';
import { READY_TO_PUBLISH_SCORE, readinessColor } from '../readinessColor';
import type { InsightState } from './useContentInsights';
import styles from './ReadinessDimensionRow.module.scss';

type ReadinessDimensionRowProps = {
  dimension: ReadinessDimension;
  isOpen: boolean;
  onToggle: () => void;
  insight: InsightState | undefined;
  /** Null for people who can only read the draft (AI help is for editors). */
  onRequestInsight: (() => void) | null;
  /** The draft's text, lowercased, to mark keyword ideas it already uses. */
  draftText: string;
};

/** One readiness area: its score, and when opened what passed, what's missing and AI suggestions. */
export function ReadinessDimensionRow({ dimension, isOpen, onToggle, insight, onRequestInsight, draftText }: ReadinessDimensionRowProps) {
  const gapCount = dimension.findings.filter((finding) => !finding.passed).length;
  const detailsId = `readiness-${dimension.key}`;
  return (
    <div className={classNames(styles.row, isOpen && styles.open)}>
      <button type="button" className={styles.summary} onClick={onToggle} aria-expanded={isOpen} aria-controls={detailsId}>
        <span className={styles.heading}>
          <span className={styles.chevron} aria-hidden="true" />
          <span className={styles.name}>{dimension.name}</span>
          {gapCount ? <span className={styles.gapCount}>{gapCount === 1 ? '1 gap' : `${gapCount} gaps`}</span> : null}
          <span className={styles.score}>{dimension.score}</span>
        </span>
        <ProgressBar value={dimension.score} color={readinessColor(dimension.score)} thickness="thin" />
        {!isOpen && dimension.score < READY_TO_PUBLISH_SCORE ? <span className={styles.advice}>{dimension.advice}</span> : null}
      </button>
      {isOpen ? (
        <div id={detailsId} className={styles.details}>
          <ul className={styles.findings}>
            {dimension.findings.map((finding) => (
              <li key={finding.text} className={classNames(styles.finding, finding.passed ? styles.passed : styles.gap)}>
                <span className={styles.mark} aria-hidden="true">
                  {finding.passed ? '✓' : '!'}
                </span>
                <span>
                  <span className={styles.visuallyHidden}>{finding.passed ? 'Done: ' : 'To improve: '}</span>
                  {finding.text}
                  {finding.examples?.length ? (
                    <span className={styles.examples}>
                      {finding.examples.map((example) => (
                        <q key={example} className={styles.example}>
                          {example}
                        </q>
                      ))}
                    </span>
                  ) : null}
                </span>
              </li>
            ))}
          </ul>
          <InsightSection state={insight} onRequest={onRequestInsight} draftText={draftText} />
        </div>
      ) : null}
    </div>
  );
}

function InsightSection({ state, onRequest, draftText }: { state: InsightState | undefined; onRequest: (() => void) | null; draftText: string }) {
  if (!onRequest) return null;
  if (!state || state.status === 'failed') {
    return (
      <div className={styles.insightActions}>
        {state?.status === 'failed' ? <Text variant="caption">{state.message}</Text> : null}
        <Button size="sm" variant="secondary" onClick={onRequest}>
          {state ? 'Try again' : '✦ Suggest improvements'}
        </Button>
      </div>
    );
  }
  if (state.status === 'loading') {
    return (
      <Text variant="caption" role="status">
        Reading the draft…
      </Text>
    );
  }
  return <InsightResult insight={state.insight} onRefresh={onRequest} draftText={draftText} />;
}

function InsightResult({ insight, onRefresh, draftText }: { insight: ContentInsight; onRefresh: () => void; draftText: string }) {
  const copy = useCopyToClipboard();
  return (
    <div className={styles.insight}>
      <p className={styles.insightSummary}>{insight.summary}</p>
      <ol className={styles.suggestions}>
        {insight.suggestions.map((suggestion) => (
          <li key={suggestion.title} className={styles.suggestion}>
            <span className={styles.suggestionTitle}>{suggestion.title}</span>
            <span className={styles.suggestionDetail}>{suggestion.detail}</span>
            {suggestion.example ? (
              <button type="button" className={styles.snippet} onClick={() => void copy(suggestion.example ?? '', 'Copied — paste it into the draft.')}>
                <span>{suggestion.example}</span>
                <span className={styles.copyHint}>Copy</span>
              </button>
            ) : null}
          </li>
        ))}
      </ol>
      {insight.keywordIdeas.length ? (
        <div className={styles.keywordIdeas}>
          <Text variant="eyebrow">Keyword ideas</Text>
          <Text variant="caption">Suggested by AI from the topic — no search volumes yet. Click one to copy it.</Text>
          <ul className={styles.ideaList}>
            {insight.keywordIdeas.map((idea) => {
              const isUsed = draftText.includes(idea.phrase.toLowerCase());
              return (
                <li key={idea.phrase}>
                  <button
                    type="button"
                    className={classNames(styles.idea, isUsed && styles.ideaUsed)}
                    title={idea.reason}
                    onClick={() => void copy(idea.phrase, `Copied “${idea.phrase}”.`)}
                  >
                    {isUsed ? <span aria-label="Already in the draft">✓ </span> : null}
                    {idea.phrase}
                    <span className={styles.ideaKind}>{KEYWORD_IDEA_KIND_LABELS[idea.kind]}</span>
                  </button>
                </li>
              );
            })}
          </ul>
        </div>
      ) : null}
      <Button size="sm" variant="ghost" onClick={onRefresh}>
        ✦ Review again
      </Button>
    </div>
  );
}
