'use client';

import { useState } from 'react';
import { Badge, Button, Checkbox, ConfirmDialog, DialogForm, Field, FormError, Modal, Switch, TagInput, Text, TextInput, useToast } from '@/components/ui';
import { useMentionMutations } from '@/data/hooks/useMentionQueries';
import {
  EMPTY_MENTION_QUERY,
  MAX_MENTION_QUERIES,
  MENTION_SOURCE_INFO,
  MENTION_SOURCES,
  mentionQueryInputSchema,
  toMentionQueryInput,
  type MentionQuery,
  type MentionQueryInput,
} from '@/domain/mentions/mention';
import { DataAccessError } from '@/data/DataAccessError';
import { formatRelativeTimeInline } from '@/lib/format/formatters';
import styles from './MentionQueriesDialog.module.scss';

type MentionQueriesDialogProps = {
  isOpen: boolean;
  clientId: string;
  queries: readonly MentionQuery[];
  canEdit: boolean;
  /** Opens straight on the form with these values (e.g. the brand name for a first query). */
  initialDraft: MentionQueryInput | null;
  onClose: () => void;
};

type Editing = { queryId: string | null; values: MentionQueryInput };

/** The watched queries: what each looks for, where, whether its last check worked; add, edit, pause or delete. */
export function MentionQueriesDialog({ isOpen, clientId, queries, canEdit, initialDraft, onClose }: MentionQueriesDialogProps) {
  return (
    <Modal isOpen={isOpen} onClose={onClose} label="Mention queries" width="lg">
      {isOpen ? <QueriesPanel clientId={clientId} queries={queries} canEdit={canEdit} initialDraft={initialDraft} onClose={onClose} /> : null}
    </Modal>
  );
}

function QueriesPanel({ clientId, queries, canEdit, initialDraft, onClose }: Omit<MentionQueriesDialogProps, 'isOpen'>) {
  const [editing, setEditing] = useState<Editing | null>(initialDraft ? { queryId: null, values: initialDraft } : null);
  const [deleting, setDeleting] = useState<MentionQuery | null>(null);
  const { deleteQuery } = useMentionMutations(clientId);
  const { showToast } = useToast();

  if (editing) {
    return (
      <QueryForm
        clientId={clientId}
        editing={editing}
        onDone={() => (initialDraft ? onClose() : setEditing(null))}
        onCancel={() => (initialDraft || !queries.length ? onClose() : setEditing(null))}
      />
    );
  }

  const isFull = queries.length >= MAX_MENTION_QUERIES;
  return (
    <div className={styles.panel}>
      <div className={styles.panelHeader}>
        <h2 className={styles.title}>Watched queries</h2>
        <Text variant="caption">
          Each query is checked hourly. Context terms keep ambiguous names on topic; excluded terms drop what isn’t about the client.
        </Text>
      </div>
      <ul className={styles.queries} aria-label="Watched queries">
        {queries.map((query) => (
          <li key={query.id} className={styles.query}>
            <div className={styles.queryText}>
              <span className={styles.queryName}>
                {query.name}
                {query.isActive ? null : <Badge color="muted">Paused</Badge>}
              </span>
              <span className={styles.queryTerms}>
                {query.terms.map((term) => `“${term}”`).join(' or ')}
                {query.contextTerms.length ? ` · with ${query.contextTerms.join(', ')}` : ''}
                {query.excludedTerms.length ? ` · not ${query.excludedTerms.join(', ')}` : ''}
              </span>
              <span className={styles.querySources}>{query.sources.map((source) => MENTION_SOURCE_INFO[source].label).join(' · ')}</span>
              {query.lastError ? (
                <span className={styles.queryError}>{query.lastError}</span>
              ) : (
                <span className={styles.queryStatus}>
                  {query.lastPolledAt ? `Checked ${formatRelativeTimeInline(query.lastPolledAt)}` : 'First check within the hour'}
                </span>
              )}
            </div>
            {canEdit ? (
              <span className={styles.queryActions}>
                <Button size="sm" onClick={() => setEditing({ queryId: query.id, values: toMentionQueryInput(query) })} aria-label={`Edit ${query.name}`}>
                  Edit
                </Button>
                <Button size="sm" variant="ghost" onClick={() => setDeleting(query)} aria-label={`Delete ${query.name}`}>
                  Delete
                </Button>
              </span>
            ) : null}
          </li>
        ))}
      </ul>
      <div className={styles.panelActions}>
        {canEdit ? (
          <Button variant="primary" onClick={() => setEditing({ queryId: null, values: EMPTY_MENTION_QUERY })} disabled={isFull}>
            {isFull ? `Up to ${MAX_MENTION_QUERIES} queries` : 'Add a query'}
          </Button>
        ) : null}
        <Button onClick={onClose}>Done</Button>
      </div>
      <ConfirmDialog
        isOpen={deleting !== null}
        title={`Stop watching “${deleting?.name ?? ''}”?`}
        description="The query and the mentions it found are deleted."
        confirmLabel="Delete query"
        tone="danger"
        isBusy={deleteQuery.isPending}
        onCancel={() => setDeleting(null)}
        onConfirm={() =>
          deleting &&
          deleteQuery.mutate(deleting.id, {
            onSuccess: () => showToast(`Stopped watching ${deleting.name}.`),
            onError: () => showToast('We couldn’t delete the query.'),
            onSettled: () => setDeleting(null),
          })
        }
      />
    </div>
  );
}

function QueryForm({ clientId, editing, onDone, onCancel }: { clientId: string; editing: Editing; onDone: () => void; onCancel: () => void }) {
  const [values, setValues] = useState<MentionQueryInput>(editing.values);
  const [error, setError] = useState('');
  const { saveQuery } = useMentionMutations(clientId);
  const { showToast } = useToast();
  const set = (next: Partial<MentionQueryInput>) => setValues({ ...values, ...next });
  const toggleSource = (source: (typeof MENTION_SOURCES)[number], on: boolean) =>
    set({
      sources: on
        ? MENTION_SOURCES.filter((candidate) => candidate === source || values.sources.includes(candidate))
        : values.sources.filter((candidate) => candidate !== source),
    });

  const save = () => {
    const parsed = mentionQueryInputSchema.safeParse(values);
    if (!parsed.success) return setError(parsed.error.issues[0]?.message ?? 'Check the query.');
    if (parsed.data.sources.includes('feeds') && !parsed.data.feedUrls.length) return setError('Add at least one feed, or untick “Your feeds”.');
    setError('');
    saveQuery.mutate(
      { input: parsed.data, queryId: editing.queryId },
      {
        onSuccess: () => {
          showToast(editing.queryId ? 'Query saved.' : `Watching ${parsed.data.name}. The first check runs within the hour.`);
          onDone();
        },
        onError: (thrown) => setError(thrown instanceof DataAccessError && thrown.isLimitReached ? thrown.reason : 'We couldn’t save the query.'),
      },
    );
  };

  return (
    <DialogForm
      title={editing.queryId ? 'Edit query' : 'Watch a query'}
      description="A mention needs one of the terms (as a whole word or phrase), one of the context terms if you add any, and none of the excluded terms."
      onSubmit={save}
      actions={
        <>
          <Button onClick={onCancel}>Cancel</Button>
          <Button type="submit" variant="primary" isBusy={saveQuery.isPending}>
            {editing.queryId ? 'Save' : 'Start watching'}
          </Button>
        </>
      }
    >
      <Field label="Name">
        <TextInput value={values.name} onChange={(event) => set({ name: event.target.value })} maxLength={80} placeholder="e.g. Brand, Founder, Competitor X" />
      </Field>
      <Field isGroup label="Terms" hint="Any of these, as a whole word or phrase. Press Enter after each (up to 5).">
        <TagInput label="Terms" values={values.terms} onChange={(terms) => set({ terms })} placeholder="e.g. Halcyon Health" max={5} />
      </Field>
      <Field isGroup label="Context terms (optional)" hint="When set, one of these must appear too — useful for names with other meanings.">
        <TagInput
          label="Context terms"
          values={values.contextTerms}
          onChange={(contextTerms) => set({ contextTerms })}
          placeholder="e.g. clinic, therapy, London"
          max={10}
        />
      </Field>
      <Field isGroup label="Exclude (optional)" hint="Mentions containing any of these are skipped.">
        <TagInput
          label="Excluded terms"
          values={values.excludedTerms}
          onChange={(excludedTerms) => set({ excludedTerms })}
          placeholder="e.g. halcyon days"
          max={10}
        />
      </Field>
      <fieldset className={styles.sources}>
        <legend className={styles.legend}>Sources</legend>
        {MENTION_SOURCES.map((source) => (
          <label key={source} className={styles.source}>
            <Checkbox checked={values.sources.includes(source)} onChange={(on) => toggleSource(source, on)} label={MENTION_SOURCE_INFO[source].label} />
            <span>
              <span className={styles.sourceLabel}>{MENTION_SOURCE_INFO[source].label}</span>
              <span className={styles.sourceDescription}>{MENTION_SOURCE_INFO[source].description}</span>
            </span>
          </label>
        ))}
      </fieldset>
      {values.sources.includes('feeds') ? (
        <Field isGroup label="Feeds (RSS or Atom)" hint="In Google Alerts, choose “Deliver to: RSS feed” and paste the feed address here.">
          <TagInput
            label="Feeds"
            values={values.feedUrls}
            onChange={(feedUrls) => set({ feedUrls })}
            placeholder="https://www.google.com/alerts/feeds/…"
            normalize={(raw) => (/^https:\/\/[^\s/]+\.[^\s]+$/.test(raw.trim()) ? raw.trim() : null)}
            invalidMessage="Paste a full https:// feed address."
            max={10}
          />
        </Field>
      ) : null}
      <Switch checked={values.isActive} onChange={(isActive) => set({ isActive })}>
        Check this query hourly
      </Switch>
      {error ? <FormError>{error}</FormError> : null}
    </DialogForm>
  );
}
