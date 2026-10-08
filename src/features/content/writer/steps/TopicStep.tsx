'use client';

import { useState } from 'react';
import { Badge, Card, CardHeader, Text, TextInput } from '@/components/ui';
import { useDatasetQuery } from '@/data/hooks/useDatasetQueries';
import { opportunityKeywordsDataset } from '@/domain/datasets/opportunityDatasets';
import { formatVolume } from '@/lib/format/formatters';
import { useActiveClient } from '../../../workspace/ActiveClientProvider';
import type { WriterTopic } from '../useArticleWriter';
import styles from './WriterSteps.module.scss';

const SUGGESTION_LIMIT = 8;
const INTENT_LABELS = { book: 'Ready to book', compare: 'Comparing', research: 'Researching' } as const;

/** Pick a keyword from the client's opportunities, or research any topic. */
export function TopicStep({ onChoose }: { onChoose: (topic: WriterTopic) => void }) {
  const client = useActiveClient();
  const keywords = useDatasetQuery(opportunityKeywordsDataset, client.id).data?.value.items ?? [];
  const [query, setQuery] = useState('');
  const search = query.trim().toLowerCase();
  const suggestions = [...keywords]
    .filter((keyword) => !search || keyword.keyword.includes(search) || keyword.topic.toLowerCase().includes(search))
    .sort((first, second) => second.opportunityScore - first.opportunityScore)
    .slice(0, SUGGESTION_LIMIT);

  return (
    <Card>
      <CardHeader title="Pick a topic" description="Start from a keyword you could win, or type your own idea." />
      <TextInput
        appearance="box"
        value={query}
        onChange={(event) => setQuery(event.target.value)}
        placeholder="Search a topic or keyword — or type your own idea"
        aria-label="Topic"
      />
      {search ? (
        <button
          type="button"
          className={styles.option}
          onClick={() => onChoose({ topic: query.trim(), keyword: search, monthlySearches: null, topicGroup: '' })}
        >
          <span className={styles.optionTitle}>Research “{query.trim()}” as a new topic</span>
          <span aria-hidden="true">→</span>
        </button>
      ) : null}
      <ul className={styles.options}>
        {suggestions.map((keyword) => (
          <li key={keyword.keyword}>
            <button
              type="button"
              className={styles.option}
              onClick={() => onChoose({ topic: keyword.keyword, keyword: keyword.keyword, monthlySearches: keyword.monthlyVolume, topicGroup: keyword.topic })}
            >
              <span className={styles.optionTitle}>{keyword.keyword}</span>
              <span className={styles.optionMeta}>
                <Text variant="meta">{formatVolume(keyword.monthlyVolume)}/mo</Text>
                <Text variant="meta">difficulty {Math.round(keyword.difficulty)}</Text>
                <Badge color="chart-2">{INTENT_LABELS[keyword.intent]}</Badge>
                <Text variant="meta">{keyword.position ? `you rank #${keyword.position}` : 'not ranking yet'}</Text>
              </span>
            </button>
          </li>
        ))}
      </ul>
      {!keywords.length ? <Text variant="caption">No keyword research yet — type any topic to start.</Text> : null}
    </Card>
  );
}
