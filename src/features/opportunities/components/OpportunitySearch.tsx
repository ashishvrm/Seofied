'use client';

import { useState, type FormEvent } from 'react';
import { Button, TextInput, useToast } from '@/components/ui';
import { opportunitiesApi, type OpportunityInterpretation } from '../opportunitiesApi';
import styles from './OpportunitySearch.module.scss';

const EXAMPLES = ['Terms people use when ready to book', 'Where competitors beat us', 'Easy wins on page two'];

type OpportunitySearchProps = {
  clientId: string;
  topics: readonly string[];
  interpretation: OpportunityInterpretation | null;
  onInterpreted: (interpretation: OpportunityInterpretation | null) => void;
};

/** "Describe what you're looking for": the AI turns the sentence into filters and shows how it understood it. */
export function OpportunitySearch({ clientId, topics, interpretation, onInterpreted }: OpportunitySearchProps) {
  const { showToast } = useToast();
  const [request, setRequest] = useState('');
  const [isSearching, setIsSearching] = useState(false);

  const search = async (text: string) => {
    const trimmed = text.trim();
    if (!trimmed) return;
    setRequest(trimmed);
    setIsSearching(true);
    try {
      onInterpreted(await opportunitiesApi.interpret(clientId, trimmed, topics));
    } catch (error) {
      showToast(error instanceof Error ? error.message : 'We couldn’t understand that search. Try rephrasing.');
    } finally {
      setIsSearching(false);
    }
  };

  const submit = (event: FormEvent) => {
    event.preventDefault();
    void search(request);
  };

  return (
    <div className={styles.search}>
      <form className={styles.form} onSubmit={submit} role="search">
        <TextInput
          appearance="pill"
          value={request}
          onChange={(event) => setRequest(event.target.value)}
          placeholder="Describe what you’re looking for, in your own words"
          aria-label="Describe the keywords you’re looking for"
        />
        <Button type="submit" variant="primary" isBusy={isSearching}>
          Find
        </Button>
      </form>
      {interpretation ? (
        <div className={styles.understood}>
          <span className={styles.caption}>Understood as</span>
          {interpretation.understoodAs.map((phrase) => (
            <span key={phrase} className={styles.chip}>
              {phrase}
            </span>
          ))}
          <button
            type="button"
            className={styles.clear}
            onClick={() => {
              setRequest('');
              onInterpreted(null);
            }}
          >
            Clear ×
          </button>
        </div>
      ) : (
        <div className={styles.examples}>
          <span className={styles.caption}>Try</span>
          {EXAMPLES.map((example) => (
            <button key={example} type="button" className={styles.example} onClick={() => void search(example)} disabled={isSearching}>
              {example}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
