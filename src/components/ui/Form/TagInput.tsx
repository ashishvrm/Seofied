'use client';

import { useState, type KeyboardEvent } from 'react';
import styles from './TagInput.module.scss';
import { TextInput } from './TextInput';

type TagInputProps = {
  values: readonly string[];
  onChange: (values: string[]) => void;
  label: string;
  placeholder?: string;
  /** Cleans an entry (e.g. a URL into a domain); null rejects it. */
  normalize?: (raw: string) => string | null;
  /** Shown when `normalize` rejects an entry. */
  invalidMessage?: string;
  max?: number;
};

/** A list of short values edited as removable tags: Enter or comma adds, × removes. */
export function TagInput({ values, onChange, label, placeholder, normalize = (raw) => raw.trim() || null, invalidMessage, max = 50 }: TagInputProps) {
  const [draft, setDraft] = useState('');
  const [error, setError] = useState('');

  const add = () => {
    const entries = draft.split(',').filter((entry) => entry.trim());
    if (entries.length === 0) return;
    const accepted = entries.map(normalize);
    if (accepted.some((entry) => entry === null)) return setError(invalidMessage ?? 'That doesn’t look right.');
    const next = [...new Set([...values, ...(accepted as string[])])].slice(0, max);
    onChange(next);
    setDraft('');
    setError('');
  };

  const onKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key === 'Enter' || event.key === ',') {
      event.preventDefault();
      add();
    } else if (event.key === 'Backspace' && !draft && values.length) {
      onChange(values.slice(0, -1));
    }
  };

  return (
    <div className={styles.tagInput}>
      {values.length ? (
        <ul className={styles.tags} aria-label={label}>
          {values.map((value) => (
            <li key={value} className={styles.tag}>
              {value}
              <button type="button" className={styles.remove} onClick={() => onChange(values.filter((kept) => kept !== value))} aria-label={`Remove ${value}`}>
                ×
              </button>
            </li>
          ))}
        </ul>
      ) : null}
      <TextInput
        value={draft}
        onChange={(event) => setDraft(event.target.value)}
        onKeyDown={onKeyDown}
        onBlur={add}
        placeholder={values.length >= max ? `Up to ${max}` : placeholder}
        disabled={values.length >= max}
        aria-label={label}
        invalid={Boolean(error)}
      />
      {error ? (
        <span className={styles.error} role="alert">
          {error}
        </span>
      ) : null}
    </div>
  );
}
