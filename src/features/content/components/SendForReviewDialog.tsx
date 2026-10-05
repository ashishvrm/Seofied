'use client';

import { useState } from 'react';
import { Accent, Button, DialogForm, DialogFormColumns, Field, FormError, Modal, Select, TextInput } from '@/components/ui';
import { useTeamQuery } from '@/data/hooks/useTeamQueries';
import type { ContentItem } from '@/domain/content/contentItem';
import type { NewTask } from '@/domain/tasks/task';
import { canAccessClient } from '@/domain/workspace/teamMember';
import { toCalendarDate } from '@/lib/format/formatters';

const REVIEW_TURNAROUND_DAYS = 2;

type SendForReviewDialogProps = {
  item: ContentItem | null;
  clientId: string;
  workspaceId: string;
  onClose: () => void;
  onSend: (item: ContentItem, reviewTask: NewTask) => Promise<unknown>;
};

/** Picks who reviews a draft; they get a task, and the piece moves to "In review". */
export function SendForReviewDialog({ item, onClose, ...formProps }: SendForReviewDialogProps) {
  return (
    <Modal isOpen={item !== null} onClose={onClose} label="Send for review" width="sm">
      {item ? <SendForReviewForm item={item} onClose={onClose} {...formProps} /> : null}
    </Modal>
  );
}

function SendForReviewForm({ item, clientId, workspaceId, onClose, onSend }: Omit<SendForReviewDialogProps, 'item'> & { item: ContentItem }) {
  const teamQuery = useTeamQuery(workspaceId);
  const reviewers = (teamQuery.data ?? []).filter((member) => member.role !== 'client_viewer' && canAccessClient(member, clientId));
  const [reviewerName, setReviewerName] = useState('');
  const [dueDate, setDueDate] = useState(() => defaultDueDate());
  const [error, setError] = useState('');
  const [isSending, setIsSending] = useState(false);
  const chosenReviewer = reviewerName || reviewers.find((member) => member.role === 'strategist')?.fullName || reviewers[0]?.fullName || '';

  const send = async () => {
    if (!chosenReviewer.trim()) return setError('Who should review this draft?');
    setIsSending(true);
    try {
      await onSend(item, { title: `Review “${item.title}”`, area: 'content', assigneeName: chosenReviewer.trim(), dueDate, priority: 'high' });
      onClose();
    } catch {
      setError('We couldn’t send it for review. Please try again.');
      setIsSending(false);
    }
  };

  return (
    <DialogForm
      title={
        <>
          Send for <Accent>review</Accent>
        </>
      }
      description={`“${item.title}” moves to In review, and the reviewer gets a task with a due date.`}
      onSubmit={() => void send()}
      actions={
        <>
          <Button onClick={onClose}>Cancel</Button>
          <Button type="submit" variant="primary" isBusy={isSending}>
            Send for review
          </Button>
        </>
      }
    >
      <DialogFormColumns>
        <Field label="Reviewer">
          {reviewers.length ? (
            <Select
              options={reviewers.map((member) => ({ value: member.fullName, label: member.fullName }))}
              value={chosenReviewer}
              onChange={setReviewerName}
            />
          ) : (
            <TextInput appearance="pill" value={reviewerName} onChange={(event) => setReviewerName(event.target.value)} placeholder="Name" />
          )}
        </Field>
        <Field label="Review by">
          <TextInput appearance="pill" type="date" value={dueDate} onChange={(event) => setDueDate(event.target.value)} />
        </Field>
      </DialogFormColumns>
      <FormError>{error}</FormError>
    </DialogForm>
  );
}

function defaultDueDate(): string {
  const due = new Date();
  due.setDate(due.getDate() + REVIEW_TURNAROUND_DAYS);
  return toCalendarDate(due);
}
