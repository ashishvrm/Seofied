'use client';

import { useState } from 'react';
import { Accent, Button, DialogForm, DialogFormColumns, Field, FormError, Modal, TextInput } from '@/components/ui';
import type { NewContentItem } from '@/domain/content/contentItem';

type NewContentDialogProps = {
  isOpen: boolean;
  onClose: () => void;
  onCreate: (item: NewContentItem) => Promise<unknown>;
  defaultOwner: string;
  /** Existing topics, offered as suggestions. */
  topics: readonly string[];
};

/** Adds an idea to the content pipeline: the piece, the search it targets, its topic and owner. */
export function NewContentDialog({ isOpen, onClose, ...formProps }: NewContentDialogProps) {
  return (
    <Modal isOpen={isOpen} onClose={onClose} label="New content piece" width="sm">
      <NewContentForm onClose={onClose} {...formProps} />
    </Modal>
  );
}

function NewContentForm({ onClose, onCreate, defaultOwner, topics }: Omit<NewContentDialogProps, 'isOpen'>) {
  const [title, setTitle] = useState('');
  const [targetKeyword, setTargetKeyword] = useState('');
  const [topic, setTopic] = useState(topics[0] ?? '');
  const [ownerName, setOwnerName] = useState(defaultOwner);
  const [dueDate, setDueDate] = useState('');
  const [error, setError] = useState('');
  const [isSaving, setIsSaving] = useState(false);

  const submit = async () => {
    if (!title.trim()) return setError('Give the piece a working title.');
    if (!targetKeyword.trim()) return setError('Which search should this piece win?');
    setIsSaving(true);
    try {
      await onCreate({ title, targetKeyword, topic, ownerName, dueDate: dueDate || null });
      onClose();
    } catch {
      setError('We couldn’t add the piece. Please try again.');
      setIsSaving(false);
    }
  };

  return (
    <DialogForm
      title={
        <>
          New <Accent>piece</Accent>
        </>
      }
      description="It starts as an idea. Build the brief next and Seofied plans the outline and questions to answer."
      onSubmit={() => void submit()}
      actions={
        <>
          <Button onClick={onClose}>Cancel</Button>
          <Button type="submit" variant="primary" isBusy={isSaving}>
            Add idea
          </Button>
        </>
      }
    >
      <Field label="Working title">
        <TextInput value={title} onChange={(event) => setTitle(event.target.value)} placeholder="Online therapy for teens: a parent’s guide" autoFocus />
      </Field>
      <Field label="Search to win">
        <TextInput appearance="pill" value={targetKeyword} onChange={(event) => setTargetKeyword(event.target.value)} placeholder="online therapy for teens" />
      </Field>
      <DialogFormColumns>
        <Field label="Topic">
          <TextInput appearance="pill" value={topic} onChange={(event) => setTopic(event.target.value)} list="content-topics" placeholder="Mental health" />
          <datalist id="content-topics">
            {topics.map((existing) => (
              <option key={existing} value={existing} />
            ))}
          </datalist>
        </Field>
        <Field label="Owner">
          <TextInput appearance="pill" value={ownerName} onChange={(event) => setOwnerName(event.target.value)} placeholder="Name" />
        </Field>
      </DialogFormColumns>
      <Field label="Due">
        <TextInput appearance="pill" type="date" value={dueDate} onChange={(event) => setDueDate(event.target.value)} />
      </Field>
      <FormError>{error}</FormError>
    </DialogForm>
  );
}
