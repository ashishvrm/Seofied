'use client';

import { useState } from 'react';
import { Accent, Button, DialogForm, DialogFormColumns, Field, FormError, Modal, Select, Text, TextArea } from '@/components/ui';
import { REPORT_CADENCE_LABELS, REPORT_FORMAT_LABELS, type ReportCadence, type ReportFormat, type ReportSchedule } from '@/domain/reports/report';
import type { ReportActions } from '../useReportActions';

const CADENCES = Object.keys(REPORT_CADENCE_LABELS) as ReportCadence[];
const FORMATS = Object.keys(REPORT_FORMAT_LABELS) as ReportFormat[];
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

type ScheduleDialogProps = { isOpen: boolean; schedule: ReportSchedule | null; actions: ReportActions; onClose: () => void };

/** How often reports are prepared for this client, in which format and for whom. */
export function ScheduleDialog({ isOpen, onClose, ...rest }: ScheduleDialogProps) {
  return (
    <Modal isOpen={isOpen} onClose={onClose} label="Report schedule" width="md">
      {isOpen ? <ScheduleForm onClose={onClose} {...rest} /> : null}
    </Modal>
  );
}

function ScheduleForm({ schedule, actions, onClose }: Omit<ScheduleDialogProps, 'isOpen'>) {
  const [cadence, setCadence] = useState<ReportCadence>(schedule?.cadence ?? 'monthly');
  const [format, setFormat] = useState<ReportFormat>(schedule?.format ?? 'pdf');
  const [recipients, setRecipients] = useState((schedule?.recipients ?? []).join(', '));
  const [error, setError] = useState('');

  const submit = () => {
    const emails = recipients
      .split(/[,\s]+/)
      .map((email) => email.trim().toLowerCase())
      .filter(Boolean);
    const invalid = emails.find((email) => !EMAIL.test(email));
    if (invalid) return setError(`“${invalid}” isn’t an email address.`);
    if (!emails.length) return setError('Add at least one recipient.');
    actions.saveSchedule({ id: schedule?.id ?? null, cadence, format, recipients: [...new Set(emails)] }, { onDone: onClose });
  };

  return (
    <DialogForm
      title={
        <>
          Report <Accent>schedule</Accent>
        </>
      }
      description="The delivery plan for this client’s reports. Every report is approved by your team before it’s shared."
      onSubmit={submit}
      actions={
        <>
          <Button onClick={onClose}>Cancel</Button>
          <Button type="submit" variant="primary" isBusy={actions.isSaving.schedule}>
            Save schedule
          </Button>
        </>
      }
    >
      <DialogFormColumns>
        <Field label="How often">
          <Select options={CADENCES.map((value) => ({ value, label: REPORT_CADENCE_LABELS[value] }))} value={cadence} onChange={setCadence} />
        </Field>
        <Field label="Format">
          <Select options={FORMATS.map((value) => ({ value, label: REPORT_FORMAT_LABELS[value] }))} value={format} onChange={setFormat} />
        </Field>
      </DialogFormColumns>
      <Field label="Recipients" hint="Comma-separated email addresses.">
        <TextArea rows={3} value={recipients} onChange={(event) => setRecipients(event.target.value)} />
      </Field>
      <Text variant="caption">Email delivery isn’t connected for this workspace yet — share approved reports with a link in the meantime.</Text>
      <FormError>{error}</FormError>
    </DialogForm>
  );
}
