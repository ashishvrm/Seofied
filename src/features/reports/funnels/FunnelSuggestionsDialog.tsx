'use client';

import { useState } from 'react';
import { Accent, Button, Field, FormError, Modal, Text, TextInput } from '@/components/ui';
import type { FunnelSuggestion } from '@/domain/funnels/funnelAdvice';
import type { FunnelMetricValues } from '@/domain/funnels/FunnelCalculator';
import { apiClient } from '@/lib/http/ApiClient';
import { FunnelCard } from './FunnelCard';
import styles from './Funnels.module.scss';

type FunnelSuggestionsDialogProps = {
  isOpen: boolean;
  clientId: string;
  values: FunnelMetricValues;
  periodLabel: string;
  onAdd: (suggestion: FunnelSuggestion) => void;
  onClose: () => void;
};

/** Asks the AI for funnels built from the metrics this client really has, previewed with real numbers before saving. */
export function FunnelSuggestionsDialog({ isOpen, onClose, ...rest }: FunnelSuggestionsDialogProps) {
  return (
    <Modal isOpen={isOpen} onClose={onClose} label="Suggested funnels" placement="sheet" width="xl">
      {isOpen ? <Suggestions onClose={onClose} {...rest} /> : null}
    </Modal>
  );
}

function Suggestions({ clientId, values, periodLabel, onAdd, onClose }: Omit<FunnelSuggestionsDialogProps, 'isOpen'>) {
  const [goal, setGoal] = useState('');
  const [suggestions, setSuggestions] = useState<FunnelSuggestion[] | null>(null);
  const [added, setAdded] = useState<ReadonlySet<string>>(new Set());
  const [isAsking, setIsAsking] = useState(false);
  const [error, setError] = useState('');
  const available = values.availableKeys();

  const ask = async () => {
    setIsAsking(true);
    setError('');
    try {
      const metrics = available.map((key) => {
        const reading = values.read(key);
        return { key, current: reading?.current ?? 0, previous: reading?.previous ?? null };
      });
      const response = await apiClient.post<{ suggestions: FunnelSuggestion[] }>(`/api/clients/${clientId}/funnels/suggestions`, {
        periodLabel,
        metrics,
        goal,
      });
      setSuggestions(response.suggestions);
    } catch (thrown) {
      setError(thrown instanceof Error ? thrown.message : 'The AI couldn’t suggest funnels just now.');
    } finally {
      setIsAsking(false);
    }
  };

  return (
    <div className={styles.dialog}>
      <header className={styles.dialogHeader}>
        <h2 className={styles.dialogTitle}>
          Suggested <Accent>funnels</Accent>
        </h2>
        <Text variant="caption">
          The AI looks at the {available.length} metrics this client has data for and proposes funnels worth tracking. Previews use {periodLabel.toLowerCase()}.
        </Text>
      </header>
      {available.length < 2 ? (
        <Text variant="lead">Connect Search Console, Analytics or Business Profile first — funnels need at least two metrics with data.</Text>
      ) : (
        <div className={styles.askRow}>
          <Field label="What do you want to understand? (optional)">
            <TextInput
              value={goal}
              onChange={(event) => setGoal(event.target.value)}
              placeholder="Why calls dropped, how search turns into bookings…"
              maxLength={300}
            />
          </Field>
          <Button variant="primary" onClick={() => void ask()} isBusy={isAsking}>
            {suggestions ? '✦ Suggest again' : '✦ Suggest funnels'}
          </Button>
        </div>
      )}
      <FormError>{error}</FormError>
      {suggestions?.map((suggestion) => (
        <div key={suggestion.name} className={styles.suggestion}>
          <FunnelCard funnel={{ ...suggestion, createdBySuggestion: true }} values={values} periodLabel={periodLabel} note={suggestion.rationale} />
          <div className={styles.suggestionActions}>
            <Button
              variant={added.has(suggestion.name) ? 'secondary' : 'primary'}
              disabled={added.has(suggestion.name)}
              onClick={() => {
                onAdd(suggestion);
                setAdded((current) => new Set([...current, suggestion.name]));
              }}
            >
              {added.has(suggestion.name) ? 'Added' : 'Add this funnel'}
            </Button>
          </div>
        </div>
      ))}
      <div className={styles.dialogFooter}>
        <Button onClick={onClose}>Done</Button>
      </div>
    </div>
  );
}
