'use client';

import { useState, type FormEvent } from 'react';
import { Button, ButtonLink, Field, FilterChips, FormError, Text, TextInput } from '@/components/ui';
import {
  GRID_DEVICES,
  GRID_SCAN_FREQUENCIES,
  GRID_SIZES,
  GRID_SPACINGS_MILES,
  MAX_GRID_KEYWORDS,
  monthlyGridPoints,
  type GridTracking,
} from '@/domain/local/localGridTracking';
import { routes } from '@/domain/navigation/routes';
import { formatNumber } from '@/lib/format/formatters';
import { classNames } from '@/lib/ui/classNames';
import styles from './GridTrackingForm.module.scss';

const FREQUENCY_LABELS = { weekly: 'Weekly', daily: 'Daily', monthly: 'Monthly' } as const;
const DEVICE_LABELS = { mobile: 'Mobile', desktop: 'Desktop' } as const;

type GridTrackingFormProps = {
  draft: GridTracking;
  onDraftChange: (draft: GridTracking) => void;
  monthlyPointLimit: number;
  /** Points the client's other locations already use each month (the quota is shared). */
  otherMonthlyPoints?: number;
  isSaving: boolean;
  onSave: () => void;
  onCancel: () => void;
};

/** Edits what the rank grid scans. The centre can also be moved by clicking the map. */
export function GridTrackingForm({ draft, onDraftChange, monthlyPointLimit, otherMonthlyPoints = 0, isSaving, onSave, onCancel }: GridTrackingFormProps) {
  const [newKeyword, setNewKeyword] = useState('');
  const [error, setError] = useState('');
  const monthlyPoints = monthlyGridPoints(draft);
  const isOverQuota = monthlyPoints + otherMonthlyPoints > monthlyPointLimit;
  const update = (changes: Partial<GridTracking>) => onDraftChange({ ...draft, ...changes });

  const addKeyword = () => {
    const keyword = newKeyword.trim().toLowerCase();
    if (!keyword) return;
    if (draft.keywords.includes(keyword)) return setError('That keyword is already tracked.');
    if (draft.keywords.length >= MAX_GRID_KEYWORDS) return setError(`Track up to ${MAX_GRID_KEYWORDS} keywords.`);
    setError('');
    setNewKeyword('');
    update({ keywords: [...draft.keywords, keyword] });
  };

  const removeKeyword = (keyword: string) => {
    if (draft.keywords.length <= 1) return setError('Keep at least one keyword.');
    setError('');
    update({ keywords: draft.keywords.filter((tracked) => tracked !== keyword) });
  };

  const submit = (event: FormEvent) => {
    event.preventDefault();
    if (!draft.center.label.trim()) return setError('Name the centre of the grid.');
    onSave();
  };

  return (
    <form className={styles.form} onSubmit={submit} noValidate>
      <div className={styles.columns}>
        <div className={styles.column}>
          <Text variant="label">
            Keywords · {draft.keywords.length} of {MAX_GRID_KEYWORDS}
          </Text>
          <ul className={styles.keywords}>
            {draft.keywords.map((keyword) => (
              <li key={keyword} className={styles.keyword}>
                {keyword}
                <button type="button" className={styles.remove} onClick={() => removeKeyword(keyword)} aria-label={`Stop tracking ${keyword}`}>
                  ×
                </button>
              </li>
            ))}
          </ul>
          <div className={styles.addKeyword}>
            <TextInput
              appearance="pill"
              value={newKeyword}
              onChange={(event) => setNewKeyword(event.target.value)}
              onKeyDown={(event) => {
                if (event.key !== 'Enter') return;
                event.preventDefault();
                addKeyword();
              }}
              placeholder="Add a keyword"
              aria-label="New keyword"
            />
            <Button size="sm" onClick={addKeyword}>
              Add
            </Button>
          </div>
        </div>

        <div className={styles.column}>
          <Text variant="label">Grid size</Text>
          <FilterChips
            label="Grid size"
            options={GRID_SIZES.map((size) => ({ value: String(size), label: `${size} × ${size}` }))}
            value={String(draft.gridSize)}
            onChange={(size) => update({ gridSize: Number(size) as GridTracking['gridSize'] })}
          />
          <Text variant="label">Distance between points</Text>
          <FilterChips
            label="Distance between points"
            options={GRID_SPACINGS_MILES.map((spacing) => ({ value: String(spacing), label: `${spacing} mi` }))}
            value={String(draft.spacingMiles)}
            onChange={(spacing) => update({ spacingMiles: Number(spacing) as GridTracking['spacingMiles'] })}
          />
        </div>

        <div className={styles.column}>
          <Field label="Centre of the grid" hint="Click the map to move it.">
            <TextInput appearance="pill" value={draft.center.label} onChange={(event) => update({ center: { ...draft.center, label: event.target.value } })} />
          </Field>
          <Text variant="label">How often</Text>
          <FilterChips
            label="How often"
            options={GRID_SCAN_FREQUENCIES.map((frequency) => ({ value: frequency, label: FREQUENCY_LABELS[frequency] }))}
            value={draft.frequency}
            onChange={(frequency) => update({ frequency })}
          />
          <Text variant="label">Device</Text>
          <FilterChips
            label="Device"
            options={GRID_DEVICES.map((device) => ({ value: device, label: DEVICE_LABELS[device] }))}
            value={draft.device}
            onChange={(device) => update({ device })}
          />
        </div>
      </div>

      <FormError>{error}</FormError>

      <div className={styles.footer}>
        <span className={classNames(styles.cost, isOverQuota && styles.overQuota)}>
          {formatNumber(monthlyPoints)} grid points a month ({draft.gridSize * draft.gridSize} points × {draft.keywords.length} keywords ×{' '}
          {FREQUENCY_LABELS[draft.frequency].toLowerCase()}){otherMonthlyPoints ? ` + ${formatNumber(otherMonthlyPoints)} for other locations` : ''} · plan
          allows {formatNumber(monthlyPointLimit)}
        </span>
        <span className={styles.actions}>
          {isOverQuota ? (
            <ButtonLink size="sm" href={routes.settings('plan')}>
              Adjust quota
            </ButtonLink>
          ) : null}
          <Button size="sm" onClick={onCancel}>
            Cancel
          </Button>
          <Button type="submit" size="sm" variant="primary" isBusy={isSaving} disabled={isOverQuota}>
            Save tracking
          </Button>
        </span>
      </div>
    </form>
  );
}
