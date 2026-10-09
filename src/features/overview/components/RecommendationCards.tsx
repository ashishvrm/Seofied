'use client';

import { useRouter } from 'next/navigation';
import { DatasetBoundary } from '@/components/data/DatasetBoundary';
import { Button, CardTitle, useToast } from '@/components/ui';
import { useSetting } from '@/data/hooks/useSettingQueries';
import { overviewRecommendationsDataset, type Recommendation } from '@/domain/datasets/overviewDatasets';
import { routes } from '@/domain/navigation/routes';
import { classNames } from '@/lib/ui/classNames';
import { completedRecommendationsSetting } from '../overviewSettings';
import styles from './RecommendationCards.module.scss';
import { useActiveClient } from '../../workspace/ActiveClientProvider';

const KIND_LABELS: Record<Recommendation['kind'], string> = { fix: 'Fix', create: 'Create', grow: 'Grow' };

/** "Do next": the top recommendations, each with impact, effort and a one-click next step. */
export function RecommendationCards({ canEdit }: { canEdit: boolean }) {
  const client = useActiveClient();
  const router = useRouter();
  const { showToast } = useToast();
  const completed = useSetting(completedRecommendationsSetting, client.id);

  const toggleDone = (key: string) => {
    const isDone = completed.value.includes(key);
    completed.save(isDone ? completed.value.filter((doneKey) => doneKey !== key) : [...completed.value, key]);
    if (!isDone) showToast('Nice — marked done. Seofied will measure the impact.');
  };

  return (
    <DatasetBoundary definition={overviewRecommendationsDataset} ownerId={client.id}>
      {({ items }) => {
        const openCount = items.filter((item) => !completed.value.includes(item.key)).length;
        return (
          <section className={styles.section}>
            <div className={styles.heading}>
              <h2 className={styles.title}>
                Do next{' '}
                <span className={styles.count}>
                  · {openCount} thing{openCount === 1 ? '' : 's'} worth doing
                </span>
              </h2>
              <span className={styles.ranking}>Ranked by impact ÷ effort</span>
            </div>
            <div className={styles.grid}>
              {items.map((item) => {
                const isDone = completed.value.includes(item.key);
                return (
                  <article key={item.key} className={classNames(styles.card, isDone && styles.done)}>
                    <div className={styles.cardTop}>
                      <CardTitle as="h3">{KIND_LABELS[item.kind]}</CardTitle>
                      {isDone ? <span className={styles.doneMark}>✓ Done</span> : null}
                    </div>
                    <p className={styles.cardTitle}>{item.title}</p>
                    <p className={styles.detail}>{item.detail}</p>
                    <dl className={styles.facts}>
                      <div>
                        <dt>Impact</dt>
                        <dd>{item.impact}</dd>
                      </div>
                      <div>
                        <dt>Effort</dt>
                        <dd>{item.effort}</dd>
                      </div>
                    </dl>
                    <div className={styles.actions}>
                      {!isDone ? (
                        <Button variant="primary" onClick={() => router.push(routes.clientScreen(client, item.targetScreen, item.targetQuery))}>
                          {item.actionLabel}
                        </Button>
                      ) : null}
                      {canEdit ? (
                        <button type="button" className={styles.toggle} onClick={() => toggleDone(item.key)}>
                          {isDone ? 'Undo' : 'Mark done'}
                        </button>
                      ) : null}
                    </div>
                  </article>
                );
              })}
            </div>
          </section>
        );
      }}
    </DatasetBoundary>
  );
}
