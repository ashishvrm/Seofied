'use client';

import { useState } from 'react';
import { Button, Card, CardHeader, CardRow, FilterChips, LoadingState, Text, TextInput } from '@/components/ui';
import {
  AUDIENCE_LABELS,
  AUDIENCES,
  isFaqHeading,
  MAX_OUTLINE_SECTIONS,
  outlineWordCount,
  WRITING_TONE_LABELS,
  WRITING_TONES,
  type OutlineSection,
} from '@/domain/writer/articlePlan';
import { formatNumber } from '@/lib/format/formatters';
import { classNames } from '@/lib/ui/classNames';
import type { ArticleWriter } from '../useArticleWriter';
import styles from './WriterSteps.module.scss';

const DEFAULT_SECTION_WORDS = 250;

/** Choose the angle and voice, then shape the outline the draft follows. */
export function OutlineStep({ writer }: { writer: ArticleWriter }) {
  const { research, angle, sections } = writer;
  if (!research) return null;

  return (
    <>
      <Card>
        <CardHeader title="Choose an angle" description="The angle becomes the article’s title." />
        <div className={styles.angles} role="radiogroup" aria-label="Angle">
          {research.angles.map((candidate) => (
            <button
              key={candidate.title}
              type="button"
              role="radio"
              aria-checked={candidate.title === angle?.title}
              className={classNames(styles.angle, candidate.title === angle?.title && styles.chosen)}
              onClick={() => writer.setAngle(candidate)}
            >
              <span className={styles.optionTitle}>{candidate.title}</span>
              <Text variant="caption">{candidate.summary}</Text>
              <Text variant="meta">{candidate.tag}</Text>
            </button>
          ))}
        </div>
      </Card>

      <CardRow align="start">
        <Card grow={2} basis={480}>
          <CardHeader
            title="Outline"
            description={sections.length ? `${sections.length} sections · about ${formatNumber(outlineWordCount(sections))} words` : undefined}
            action={
              <Button size="sm" onClick={() => void writer.buildOutline()} isBusy={writer.busy === 'outline'}>
                {sections.length ? 'Rebuild outline' : 'Build outline'}
              </Button>
            }
          />
          {writer.busy === 'outline' && !sections.length ? <LoadingState message="Planning the sections…" /> : null}
          {sections.length ? <OutlineEditor sections={sections} onChange={writer.setSections} /> : null}
        </Card>
        <Card grow={1} basis={260}>
          <CardHeader title="Voice" description="Rebuild the outline after changing these." />
          <Text variant="label">Tone</Text>
          <FilterChips
            label="Tone"
            options={WRITING_TONES.map((value) => ({ value, label: WRITING_TONE_LABELS[value] }))}
            value={writer.tone}
            onChange={writer.setTone}
          />
          <Text variant="label">Written for</Text>
          <FilterChips
            label="Written for"
            options={AUDIENCES.map((value) => ({ value, label: AUDIENCE_LABELS[value] }))}
            value={writer.audience}
            onChange={writer.setAudience}
          />
          <Text variant="caption">Writing uses your workspace’s AI provider (Settings → AI providers).</Text>
        </Card>
      </CardRow>
    </>
  );
}

function OutlineEditor({ sections, onChange }: { sections: OutlineSection[]; onChange: (sections: OutlineSection[]) => void }) {
  const [newHeading, setNewHeading] = useState('');
  const update = (index: number, changes: Partial<OutlineSection>) =>
    onChange(sections.map((section, position) => (position === index ? { ...section, ...changes } : section)));
  const move = (index: number, offset: -1 | 1) => {
    const target = index + offset;
    if (target < 0 || target >= sections.length) return;
    const next = [...sections];
    [next[index], next[target]] = [next[target], next[index]];
    onChange(next);
  };
  const add = () => {
    if (!newHeading.trim() || sections.length >= MAX_OUTLINE_SECTIONS) return;
    const faqIndex = sections.findIndex((section) => isFaqHeading(section.heading));
    const insertAt = faqIndex >= 0 ? faqIndex : sections.length;
    onChange([...sections.slice(0, insertAt), { heading: newHeading.trim(), targetWords: DEFAULT_SECTION_WORDS }, ...sections.slice(insertAt)]);
    setNewHeading('');
  };

  return (
    <>
      <ol className={styles.outline}>
        {sections.map((section, index) => (
          <li key={`${index}-${section.heading}`} className={styles.outlineRow}>
            <span className={styles.outlineNumber}>{index + 1}</span>
            <TextInput
              appearance="pill"
              defaultValue={section.heading}
              onBlur={(event) => update(index, { heading: event.target.value.trim() || section.heading })}
              aria-label={`Section ${index + 1} heading`}
            />
            <TextInput
              appearance="pill"
              type="number"
              min={60}
              max={900}
              step={50}
              className={styles.wordsInput}
              defaultValue={section.targetWords}
              onBlur={(event) => update(index, { targetWords: Math.min(900, Math.max(60, Number(event.target.value) || section.targetWords)) })}
              aria-label={`Section ${index + 1} words`}
            />
            <span className={styles.outlineActions}>
              <Button size="sm" variant="ghost" onClick={() => move(index, -1)} disabled={index === 0} aria-label="Move up">
                ↑
              </Button>
              <Button size="sm" variant="ghost" onClick={() => move(index, 1)} disabled={index === sections.length - 1} aria-label="Move down">
                ↓
              </Button>
              <Button
                size="sm"
                variant="ghost"
                onClick={() => onChange(sections.filter((_, position) => position !== index))}
                disabled={sections.length <= 3}
                aria-label="Remove section"
              >
                ×
              </Button>
            </span>
          </li>
        ))}
      </ol>
      <div className={styles.addSection}>
        <TextInput
          appearance="pill"
          value={newHeading}
          onChange={(event) => setNewHeading(event.target.value)}
          onKeyDown={(event) => {
            if (event.key !== 'Enter') return;
            event.preventDefault();
            add();
          }}
          placeholder="Add a section"
          aria-label="New section heading"
        />
        <Button size="sm" onClick={add} disabled={!newHeading.trim() || sections.length >= MAX_OUTLINE_SECTIONS}>
          Add
        </Button>
      </div>
    </>
  );
}
