'use client';

import { useState } from 'react';
import { Accent, Badge, Button, DialogForm, DialogFormColumns, Field, FormError, Modal, Select, Switch, Text, TextArea } from '@/components/ui';
import { useReportDeliveriesQuery } from '@/data/hooks/useReportQueries';
import {
  REPORT_CADENCE_LABELS,
  REPORT_DELIVERY_STATUS_INFO,
  REPORT_FORMAT_LABELS,
  type ReportCadence,
  type ReportDelivery,
  type ReportFormat,
  type ReportSchedule,
} from '@/domain/reports/report';
import { formatDateTime, pluralize } from '@/lib/format/formatters';
import { useActiveClient } from '../../workspace/ActiveClientProvider';
import type { ReportActions } from '../useReportActions';
import styles from './ReportDialogs.module.scss';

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
  const [isPaused, setIsPaused] = useState(schedule?.isPaused ?? false);
  const client = useActiveClient();
  const deliveries = useReportDeliveriesQuery(client.id, Boolean(schedule));
  const [error, setError] = useState('');

  const submit = () => {
    const emails = recipients
      .split(/[,\s]+/)
      .map((email) => email.trim().toLowerCase())
      .filter(Boolean);
    const invalid = emails.find((email) => !EMAIL.test(email));
    if (invalid) return setError(`“${invalid}” isn’t an email address.`);
    if (!emails.length) return setError('Add at least one recipient.');
    actions.saveSchedule({ id: schedule?.id ?? null, cadence, format, recipients: [...new Set(emails)], isPaused }, { onDone: onClose });
  };

  return (
    <DialogForm
      title={
        <>
          Report <Accent>schedule</Accent>
        </>
      }
      description="Approved reports are emailed on this schedule with a live link (and a PDF when chosen). Only approved reports go out, and never the same one twice."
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
      <Switch checked={isPaused} onChange={setIsPaused}>
        Pause emails
      </Switch>
      {schedule ? <NextSend schedule={schedule} isPaused={isPaused} /> : null}
      <FormError>{error}</FormError>
      {deliveries.data?.length ? <DeliveryHistory deliveries={deliveries.data} /> : null}
    </DialogForm>
  );
}

function NextSend({ schedule, isPaused }: { schedule: ReportSchedule; isPaused: boolean }) {
  if (isPaused) return <Text variant="caption">Paused — no emails until you turn this back on.</Text>;
  return (
    <Text variant="caption">
      {schedule.nextSendAt ? `Next email ${formatDateTime(schedule.nextSendAt)} (your time).` : 'The first email is scheduled when you save.'}
      {schedule.lastSentAt ? ` Last sent ${formatDateTime(schedule.lastSentAt)}.` : ''}
    </Text>
  );
}

/** The latest emails: sent, sending, failed (with why) or skipped (e.g. no newly approved report). */
function DeliveryHistory({ deliveries }: { deliveries: readonly ReportDelivery[] }) {
  return (
    <section className={styles.deliveries} aria-label="Recent report emails">
      <Text variant="label">Recent emails</Text>
      <ul className={styles.deliveryList}>
        {deliveries.map((delivery) => (
          <li key={delivery.id} className={styles.delivery}>
            <Badge color={REPORT_DELIVERY_STATUS_INFO[delivery.status].color}>{REPORT_DELIVERY_STATUS_INFO[delivery.status].label}</Badge>
            <span className={styles.deliveryWhen}>{formatDateTime(delivery.sentAt ?? delivery.createdAt)}</span>
            <span className={styles.deliveryDetail}>
              {delivery.detail || `${pluralize(delivery.recipientCount, 'recipient')} · ${REPORT_FORMAT_LABELS[delivery.format]}`}
            </span>
          </li>
        ))}
      </ul>
    </section>
  );
}
