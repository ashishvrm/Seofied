import { Card, CardHeader, CardRow, LoadingState, Text } from '@/components/ui';
import type { ArticleResearch } from '@/domain/writer/articlePlan';
import { formatNumber } from '@/lib/format/formatters';
import styles from './WriterSteps.module.scss';

/** What the AI found: questions people ask, gaps to own, terms to cover and sources worth citing. */
export function ResearchStep({ topic, research, isResearching }: { topic: string; research: ArticleResearch | null; isResearching: boolean }) {
  if (isResearching || !research) {
    return (
      <Card>
        {isResearching ? (
          <LoadingState message={`Researching “${topic}”…`} />
        ) : (
          <Text variant="caption">The research didn’t finish. Go back and pick the topic again.</Text>
        )}
      </Card>
    );
  }

  return (
    <>
      <Text variant="caption">AI research is a starting point: check every claim against the sources before publishing.</Text>
      <CardRow align="start">
        <Card grow={1} basis={320}>
          <CardHeader title="Questions people ask" />
          <ResearchList items={research.questions} />
        </Card>
        <Card grow={1} basis={320}>
          <CardHeader title="Gaps you can own" />
          <ResearchList items={research.gaps} />
        </Card>
      </CardRow>
      <CardRow align="start">
        <Card grow={1} basis={320}>
          <CardHeader title="Terms to cover" description={`Aim for about ${formatNumber(research.targetWordCount)} words`} />
          <div className={styles.terms}>
            {research.terms.map((term) => (
              <span key={term} className={styles.term}>
                {term}
              </span>
            ))}
          </div>
        </Card>
        <Card grow={1} basis={320}>
          <CardHeader title="Sources to cite" description="Organizations to look up — link their pages yourself" />
          <ResearchList items={research.sources} />
        </Card>
      </CardRow>
    </>
  );
}

function ResearchList({ items }: { items: readonly string[] }) {
  return (
    <ul className={styles.researchList}>
      {items.map((item) => (
        <li key={item}>{item}</li>
      ))}
    </ul>
  );
}
