'use client';

import { useState } from 'react';
import { Accent, Button, DialogForm, DialogFormColumns, Field, FilterChips, FormError, Modal, Text, TextInput } from '@/components/ui';
import { REPORT_PERIOD_LABELS, REPORT_PERIODS, REPORT_STYLE_LABELS, type NewReport, type ReportPeriod } from '@/domain/reports/report';
import { REPORT_WRITING_STYLES } from '@/domain/reports/reportSummary';
import type { ReportWritingStyle } from '@/domain/reports/reportWidgets';

type NewReportDialogProps = { isOpen: boolean; isSaving: boolean; onCreate: (report: NewReport) => void; onClose: () => void };

/** Names a report, picks its period and writing style; widgets start from the style's defaults. */
export function NewReportDialog({ isOpen, onClose, ...formProps }: NewReportDialogProps) {
  return (
    <Modal isOpen={isOpen} onClose={onClose} label="New report" width="md">
      {isOpen ? <NewReportForm onClose={onClose} {...formProps} /> : null}
    </Modal>
  );
}

function NewReportForm({ isSaving, onCreate, onClose }: Omit<NewReportDialogProps, 'isOpen'>) {
  const [title, setTitle] = useState('');
  const [period, setPeriod] = useState<ReportPeriod>('month');
  const [periodStart, setPeriodStart] = useState('');
  const [periodEnd, setPeriodEnd] = useState('');
  const [writingStyle, setWritingStyle] = useState<ReportWritingStyle>('executive');
  const [error, setError] = useState('');

  const submit = () => {
    if (!title.trim()) return setError('Name the report, like “October monthly”.');
    if (period === 'custom' && (!periodStart || !periodEnd || periodStart > periodEnd)) return setError('Pick a start date on or before the end date.');
    onCreate({
      title: title.trim(),
      period,
      writingStyle,
      periodStart: period === 'custom' ? periodStart : null,
      periodEnd: period === 'custom' ? periodEnd : null,
    });
  };

  return (
    <DialogForm
      title={
        <>
          New <Accent>report</Accent>
        </>
      }
      description="Seofied fills it with this period’s numbers and writes the summary; you approve before anyone sees it."
      onSubmit={submit}
      actions={
        <>
          <Button onClick={onClose}>Cancel</Button>
          <Button type="submit" variant="primary" isBusy={isSaving}>
            Create report
          </Button>
        </>
      }
    >
      <Field label="Report name">
        <TextInput appearance="pill" value={title} onChange={(event) => setTitle(event.target.value)} placeholder="October monthly" />
      </Field>
      <Text variant="label">Period</Text>
      <FilterChips
        label="Period"
        options={REPORT_PERIODS.map((value) => ({ value, label: REPORT_PERIOD_LABELS[value] }))}
        value={period}
        onChange={setPeriod}
      />
      {period === 'custom' ? (
        <DialogFormColumns>
          <Field label="From">
            <TextInput appearance="pill" type="date" value={periodStart} onChange={(event) => setPeriodStart(event.target.value)} />
          </Field>
          <Field label="To">
            <TextInput appearance="pill" type="date" value={periodEnd} onChange={(event) => setPeriodEnd(event.target.value)} />
          </Field>
        </DialogFormColumns>
      ) : null}
      <Text variant="label">Writing style</Text>
      <FilterChips
        label="Writing style"
        options={REPORT_WRITING_STYLES.map((value) => ({ value, label: REPORT_STYLE_LABELS[value] }))}
        value={writingStyle}
        onChange={setWritingStyle}
      />
      <FormError>{error}</FormError>
    </DialogForm>
  );
}
