'use client';

import { useState, type FormEvent } from 'react';
import { QueryBoundary } from '@/components/data/QueryBoundary';
import { Button, Card, CardTitle, Select, Switch, TextInput, useToast } from '@/components/ui';
import { useAlertRuleMutations, useAlertRulesQuery } from '@/data/hooks/useAlertQueries';
import { ALERT_CHANNELS } from '@/domain/alerts/alert';
import styles from './AlertRulesCard.module.scss';

const CHANNEL_OPTIONS = ALERT_CHANNELS.map((channel) => ({ value: channel, label: channel }));

/** "Tell me when…": plain-language rules that raise alerts, each switchable on and off. */
export function AlertRulesCard({ clientId, canEdit }: { clientId: string; canEdit: boolean }) {
  const rules = useAlertRulesQuery(clientId);
  const { create, setEnabled, remove } = useAlertRuleMutations(clientId);
  const { showToast } = useToast();
  const [condition, setCondition] = useState('');
  const [channel, setChannel] = useState<(typeof ALERT_CHANNELS)[number]>('In app');

  const addRule = async (event: FormEvent) => {
    event.preventDefault();
    const text = condition.trim();
    if (!text) return;
    await create.mutateAsync({ condition: text.charAt(0).toUpperCase() + text.slice(1), channel, enabled: true });
    setCondition('');
    showToast('Rule added. Seofied will watch for it from now on.');
  };

  return (
    <Card grow={1} basis={340}>
      <CardTitle>Tell me when…</CardTitle>
      {canEdit ? (
        <form className={styles.form} onSubmit={addRule}>
          <TextInput
            appearance="pill"
            value={condition}
            onChange={(event) => setCondition(event.target.value)}
            placeholder="e.g. A competitor ranks above us for therapy"
            aria-label="New alert rule"
          />
          <div className={styles.formActions}>
            <Select size="sm" options={CHANNEL_OPTIONS} value={channel} onChange={setChannel} aria-label="Send alerts to" />
            <Button type="submit" variant="primary" size="sm" isBusy={create.isPending} disabled={!condition.trim()}>
              Add
            </Button>
          </div>
        </form>
      ) : null}
      <QueryBoundary query={rules} isEmpty={(list) => list.length === 0} emptyMessage="No alert rules yet.">
        {(list) => (
          <ul className={styles.rules}>
            {list.map((rule) => (
              <li key={rule.id} className={styles.rule}>
                <span className={styles.ruleText}>
                  <span className={styles.condition}>{rule.condition}</span>
                  <span className={styles.channel}>{rule.channel}</span>
                </span>
                <Switch
                  checked={rule.enabled}
                  onChange={(enabled) => setEnabled.mutate({ ruleId: rule.id, enabled })}
                  disabled={!canEdit}
                  ariaLabel={`Alert rule: ${rule.condition}`}
                />
                {canEdit ? (
                  <button type="button" className={styles.remove} onClick={() => remove.mutate(rule.id)} aria-label={`Delete rule: ${rule.condition}`}>
                    ×
                  </button>
                ) : null}
              </li>
            ))}
          </ul>
        )}
      </QueryBoundary>
    </Card>
  );
}
