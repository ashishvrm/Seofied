'use client';

import { useState } from 'react';
import { Accent, Button, DialogForm, Field, FormError, Modal, Select, Text, TextInput } from '@/components/ui';
import { FUNNEL_TEMPLATES, funnelStagesSchema, MAX_FUNNEL_STAGES, type FunnelStage } from '@/domain/funnels/funnel';
import { FUNNEL_METRIC_SOURCE_LABELS, FUNNEL_METRIC_SOURCES, FUNNEL_METRICS, type FunnelMetricKey } from '@/domain/funnels/funnelMetrics';
import { classNames } from '@/lib/ui/classNames';
import styles from './Funnels.module.scss';

export type FunnelDraft = { name: string; description: string; stages: FunnelStage[] };

type FunnelBuilderDialogProps = {
  /** The funnel being edited, or null to build a new one. */
  initial: FunnelDraft | null;
  isOpen: boolean;
  isSaving: boolean;
  availableKeys: readonly FunnelMetricKey[];
  onSave: (draft: FunnelDraft) => void;
  onClose: () => void;
};

const BLANK: FunnelDraft = { name: '', description: '', stages: FUNNEL_TEMPLATES[0].stages };

/** Build or edit a funnel: start from a template, then name the stages and pick the metrics each one adds up. */
export function FunnelBuilderDialog({ isOpen, onClose, ...rest }: FunnelBuilderDialogProps) {
  return (
    <Modal isOpen={isOpen} onClose={onClose} label="Funnel builder" placement="sheet" width="lg">
      {isOpen ? <FunnelBuilderForm onClose={onClose} {...rest} /> : null}
    </Modal>
  );
}

function FunnelBuilderForm({ initial, isSaving, availableKeys, onSave, onClose }: Omit<FunnelBuilderDialogProps, 'isOpen'>) {
  const [draft, setDraft] = useState<FunnelDraft>(initial ?? { ...BLANK, name: FUNNEL_TEMPLATES[0].name, description: FUNNEL_TEMPLATES[0].description });
  const [error, setError] = useState('');
  const available = new Set<string>(availableKeys);

  const setStage = (index: number, changes: Partial<FunnelStage>) =>
    setDraft((current) => ({ ...current, stages: current.stages.map((stage, position) => (position === index ? { ...stage, ...changes } : stage)) }));
  const moveStage = (index: number, offset: number) =>
    setDraft((current) => {
      const stages = [...current.stages];
      const [moved] = stages.splice(index, 1);
      stages.splice(index + offset, 0, moved);
      return { ...current, stages };
    });
  const toggleMetric = (index: number, key: FunnelMetricKey) => {
    const stage = draft.stages[index];
    setStage(index, { metricKeys: stage.metricKeys.includes(key) ? stage.metricKeys.filter((existing) => existing !== key) : [...stage.metricKeys, key] });
  };

  const applyTemplate = (key: string) => {
    const template = FUNNEL_TEMPLATES.find((candidate) => candidate.key === key);
    if (template) setDraft({ name: template.name, description: template.description, stages: template.stages.map((stage) => ({ ...stage })) });
  };

  const submit = () => {
    if (!draft.name.trim()) return setError('Give the funnel a name.');
    const stages = funnelStagesSchema.safeParse(draft.stages);
    if (!stages.success) return setError(stages.error.issues[0]?.message ?? 'Check the stages.');
    setError('');
    onSave({ name: draft.name.trim(), description: draft.description.trim(), stages: stages.data });
  };

  return (
    <DialogForm
      title={
        <>
          {initial ? 'Edit' : 'Build a'} <Accent>funnel</Accent>
        </>
      }
      description="Each stage adds up the metrics you pick. Stages should narrow: later stages count fewer people."
      onSubmit={submit}
      actions={
        <>
          <Button onClick={onClose}>Cancel</Button>
          <Button type="submit" variant="primary" isBusy={isSaving}>
            Save funnel
          </Button>
        </>
      }
    >
      {initial ? null : (
        <Field label="Start from">
          <Select
            options={FUNNEL_TEMPLATES.map((template) => ({ value: template.key, label: template.name }))}
            value={FUNNEL_TEMPLATES.find((template) => template.name === draft.name)?.key ?? FUNNEL_TEMPLATES[0].key}
            onChange={applyTemplate}
          />
        </Field>
      )}
      <Field label="Name">
        <TextInput value={draft.name} onChange={(event) => setDraft({ ...draft, name: event.target.value })} maxLength={80} />
      </Field>
      <Field label="Description (optional)">
        <TextInput value={draft.description} onChange={(event) => setDraft({ ...draft, description: event.target.value })} maxLength={300} />
      </Field>

      <ol className={styles.stageEditors}>
        {draft.stages.map((stage, index) => (
          <li key={index} className={styles.stageEditor}>
            <div className={styles.stageEditorHeader}>
              <span className={styles.stageNumber}>{index + 1}</span>
              <TextInput
                value={stage.name}
                onChange={(event) => setStage(index, { name: event.target.value })}
                aria-label={`Stage ${index + 1} name`}
                maxLength={40}
              />
              <div className={styles.stageButtons}>
                <Button size="sm" variant="ghost" onClick={() => moveStage(index, -1)} disabled={index === 0} aria-label={`Move stage ${index + 1} up`}>
                  ↑
                </Button>
                <Button
                  size="sm"
                  variant="ghost"
                  onClick={() => moveStage(index, 1)}
                  disabled={index === draft.stages.length - 1}
                  aria-label={`Move stage ${index + 1} down`}
                >
                  ↓
                </Button>
                <Button
                  size="sm"
                  variant="ghost"
                  onClick={() => setDraft({ ...draft, stages: draft.stages.filter((_, position) => position !== index) })}
                  disabled={draft.stages.length <= 2}
                >
                  Remove
                </Button>
              </div>
            </div>
            <div className={styles.metricGroups} role="group" aria-label={`Metrics for ${stage.name || `stage ${index + 1}`}`}>
              {FUNNEL_METRIC_SOURCES.map((source) => (
                <div key={source} className={styles.metricGroup}>
                  <Text variant="caption">{FUNNEL_METRIC_SOURCE_LABELS[source]}</Text>
                  <div className={styles.metricChips}>
                    {FUNNEL_METRICS.filter((metric) => metric.source === source).map((metric) => {
                      const isSelected = stage.metricKeys.includes(metric.key);
                      const hasData = available.has(metric.key);
                      return (
                        <button
                          key={metric.key}
                          type="button"
                          className={classNames(styles.metricChip, isSelected && styles.metricChipSelected, !hasData && styles.metricChipEmpty)}
                          aria-pressed={isSelected}
                          title={hasData ? metric.description : `${metric.description} No data yet for this client.`}
                          onClick={() => toggleMetric(index, metric.key)}
                        >
                          {metric.label}
                          {hasData ? null : <span className={styles.noData}>no data</span>}
                        </button>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>
          </li>
        ))}
      </ol>
      {draft.stages.length < MAX_FUNNEL_STAGES ? (
        <div>
          <Button
            size="sm"
            onClick={() => setDraft({ ...draft, stages: [...draft.stages, { name: `Stage ${draft.stages.length + 1}`, description: '', metricKeys: [] }] })}
          >
            Add a stage
          </Button>
        </div>
      ) : null}
      <FormError>{error}</FormError>
    </DialogForm>
  );
}
