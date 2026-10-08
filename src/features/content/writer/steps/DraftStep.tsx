import { Button, Card, CardHeader, LoadingState, ProgressBar, SafeHtml, Text } from '@/components/ui';
import type { ArticleWriter } from '../useArticleWriter';
import styles from './WriterSteps.module.scss';

/** The draft being written section by section, with rewrite, shorter and longer for each one. */
export function DraftStep({ writer }: { writer: ArticleWriter }) {
  const { sections, sectionStates, angle } = writer;
  const done = sectionStates.filter((state) => state.status === 'done').length;

  return (
    <Card>
      <CardHeader
        title={angle?.title ?? 'Draft'}
        description={sectionStates.length ? `${done} of ${sections.length} sections written · saved to Content as you go` : 'Setting up the draft…'}
      />
      {sectionStates.length ? (
        <ProgressBar value={(done / sections.length) * 100} color="success" thickness="thin" label="Draft progress" />
      ) : (
        <LoadingState message="Creating the content piece…" />
      )}
      <ol className={styles.draftSections}>
        {sectionStates.map((state, index) => (
          <li key={sections[index]?.heading ?? index} className={styles.draftSection}>
            <div className={styles.draftSectionHeader}>
              <Text variant="label">
                {index + 1} · {sections[index]?.heading}
              </Text>
              {state.status === 'done' || state.status === 'failed' ? (
                <span className={styles.outlineActions}>
                  {state.status === 'failed' ? (
                    <Button size="sm" onClick={() => void writer.reworkSection(index, 'write')}>
                      Try again
                    </Button>
                  ) : (
                    <>
                      <Button size="sm" variant="ghost" onClick={() => void writer.reworkSection(index, 'rewrite')}>
                        Rewrite
                      </Button>
                      <Button size="sm" variant="ghost" onClick={() => void writer.reworkSection(index, 'shorter')}>
                        Shorter
                      </Button>
                      <Button size="sm" variant="ghost" onClick={() => void writer.reworkSection(index, 'longer')}>
                        Longer
                      </Button>
                    </>
                  )}
                </span>
              ) : null}
            </div>
            {state.status === 'writing' ? <Text variant="caption">Writing…</Text> : null}
            {state.status === 'waiting' ? <Text variant="caption">Waiting…</Text> : null}
            {state.status === 'failed' ? <Text variant="caption">This section didn’t finish.</Text> : null}
            {state.html && state.status !== 'writing' ? <SafeHtml html={state.html} /> : null}
          </li>
        ))}
      </ol>
    </Card>
  );
}
