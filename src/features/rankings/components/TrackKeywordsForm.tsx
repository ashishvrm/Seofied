'use client';

import { useRef, useState, type ChangeEvent } from 'react';
import { Button, Field, FormError, SegmentedControl, Select, Text, TextArea, TextInput, useToast } from '@/components/ui';
import {
  CHECK_FREQUENCIES,
  parseKeywordList,
  TRACKING_DEVICES,
  TRACKING_LOCATIONS,
  type CheckFrequency,
  type NewTrackedKeyword,
  type TrackingDevice,
} from '@/domain/rankings/trackedKeyword';
import { CsvDocument } from '@/lib/csv/CsvDocument';
import { pluralize } from '@/lib/format/formatters';
import { keywordSuggestionsApi } from '../keywordSuggestionsApi';
import styles from './TrackKeywordsForm.module.scss';

const LOCATION_OPTIONS = TRACKING_LOCATIONS.map((location) => ({ value: location, label: location }));
const UNTAGGED = 'Untagged';

type TrackKeywordsFormProps = {
  clientId: string;
  existingTags: readonly string[];
  /** How many more keywords the plan allows. */
  remainingAllowance: number;
  onTrack: (keywords: NewTrackedKeyword[]) => Promise<{ added: number }>;
  /** Called after keywords were added (the dialog closes). */
  onTracked?: () => void;
};

/** Add keywords to track by typing, pasting, uploading a CSV or asking the AI for ideas. */
export function TrackKeywordsForm({ clientId, existingTags, remainingAllowance, onTrack, onTracked }: TrackKeywordsFormProps) {
  const { showToast } = useToast();
  const fileInput = useRef<HTMLInputElement>(null);
  const [text, setText] = useState('');
  const [tag, setTag] = useState('');
  const [location, setLocation] = useState<string>(TRACKING_LOCATIONS[0]);
  const [device, setDevice] = useState<TrackingDevice>('both');
  const [frequency, setFrequency] = useState<CheckFrequency>('daily');
  const [error, setError] = useState('');
  const [isSaving, setIsSaving] = useState(false);
  const [isSuggesting, setIsSuggesting] = useState(false);
  const keywords = parseKeywordList(text);

  const track = async (entries: NewTrackedKeyword[]) => {
    if (!entries.length) return setError('Type or paste at least one keyword.');
    if (entries.length > remainingAllowance)
      return setError(`That’s more than your plan allows — ${pluralize(remainingAllowance, 'keyword')} left for this client.`);
    setError('');
    setIsSaving(true);
    try {
      const { added } = await onTrack(entries);
      const skipped = entries.length - added;
      showToast(`${pluralize(added, 'keyword')} added — first positions arrive after the next check.${skipped ? ` ${skipped} already tracked.` : ''}`);
      setText('');
      onTracked?.();
    } catch {
      setError('We couldn’t add those keywords. Please try again.');
    } finally {
      setIsSaving(false);
    }
  };

  const trackTyped = () => void track(keywords.map((keyword) => ({ keyword, tags: [tag.trim() || UNTAGGED], location, device, frequency })));

  const suggest = async () => {
    setIsSuggesting(true);
    try {
      const { keywords: suggestions } = await keywordSuggestionsApi.suggest(clientId, tag.trim() || undefined);
      setText((current) => [current.trim(), ...suggestions].filter(Boolean).join('\n'));
      showToast(`${pluralize(suggestions.length, 'suggestion')} added below — remove any you don’t want, then track them.`);
    } catch (suggestError) {
      showToast(suggestError instanceof Error ? suggestError.message : 'We couldn’t get suggestions right now.');
    } finally {
      setIsSuggesting(false);
    }
  };

  const importCsv = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;
    const entries = CsvDocument.parse(await file.text())
      .records()
      .map((record) => toTrackedKeyword(record, { tag: tag.trim() || UNTAGGED, location, device, frequency }))
      .filter((entry): entry is NewTrackedKeyword => entry !== null);
    if (!entries.length) return setError('No keywords found. The CSV needs a “keyword” column.');
    void track(entries);
  };

  return (
    <div className={styles.form}>
      <TextArea
        value={text}
        onChange={(event) => setText(event.target.value)}
        rows={6}
        placeholder={'online therapy for teens\ntelehealth for panic attacks\nvirtual therapist near me'}
        aria-label="Keywords, one per line or comma-separated"
      />
      <Text variant="caption">
        {keywords.length ? `${pluralize(keywords.length, 'keyword')} ready to add` : 'One keyword per line, or separate with commas'}
      </Text>
      <div className={styles.sources}>
        <Button size="sm" onClick={() => void suggest()} isBusy={isSuggesting}>
          ✦ Suggest keywords
        </Button>
        <Button size="sm" onClick={() => fileInput.current?.click()}>
          Upload CSV
        </Button>
        <input ref={fileInput} type="file" accept=".csv,text/csv" className={styles.fileInput} onChange={(event) => void importCsv(event)} />
      </div>
      <Field label="Tag">
        <TextInput appearance="pill" value={tag} onChange={(event) => setTag(event.target.value)} list="keyword-tags" placeholder="e.g. Mental health" />
        <datalist id="keyword-tags">
          {existingTags.map((existing) => (
            <option key={existing} value={existing} />
          ))}
        </datalist>
      </Field>
      <Field label="Location">
        <Select options={LOCATION_OPTIONS} value={location} onChange={setLocation} />
      </Field>
      <Field label="Device">
        <SegmentedControl options={TRACKING_DEVICES} value={device} onChange={setDevice} label="Device" />
      </Field>
      <Field label="Check rankings">
        <SegmentedControl options={CHECK_FREQUENCIES} value={frequency} onChange={setFrequency} label="Check rankings" />
      </Field>
      <FormError>{error}</FormError>
      <Button variant="primary" onClick={trackTyped} isBusy={isSaving} disabled={!keywords.length}>
        {keywords.length ? `Track ${pluralize(keywords.length, 'keyword')}` : 'Track keywords'}
      </Button>
      <Text variant="caption">CSV columns: keyword, tag, location, device — up to 5,000 rows.</Text>
    </div>
  );
}

/** One CSV row → a keyword to track, falling back to the form's choices for missing columns. */
function toTrackedKeyword(
  record: Record<string, string>,
  defaults: { tag: string; location: string; device: TrackingDevice; frequency: CheckFrequency },
): NewTrackedKeyword | null {
  const [keyword] = parseKeywordList(record.keyword ?? Object.values(record)[0] ?? '');
  if (!keyword) return null;
  const device = TRACKING_DEVICES.find((option) => option.value === record.device?.toLowerCase())?.value ?? defaults.device;
  return { keyword, tags: [record.tag || defaults.tag], location: record.location || defaults.location, device, frequency: defaults.frequency };
}
