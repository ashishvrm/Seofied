'use client';

import { useState } from 'react';
import { Accent, Button, DialogForm, DialogFormColumns, Field, FormError, Modal, Select, TextInput } from '@/components/ui';
import { areaLabel, priorityLabel, TASK_AREAS, TASK_PRIORITIES, type NewTask, type TaskPriority } from '@/domain/tasks/task';
import type { ClientScreen } from '@/domain/navigation/screens';

type NewTaskDialogProps = {
  isOpen: boolean;
  onClose: () => void;
  onCreate: (task: NewTask) => Promise<unknown>;
  defaultAssignee: string;
};

const AREA_OPTIONS = TASK_AREAS.map((area) => ({ value: area, label: areaLabel(area) }));
const PRIORITY_OPTIONS = TASK_PRIORITIES.map((priority) => ({ value: priority, label: priorityLabel(priority) }));

/** Adds a task: what to do, which area it belongs to, who owns it and when it's due. */
export function NewTaskDialog({ isOpen, onClose, onCreate, defaultAssignee }: NewTaskDialogProps) {
  return (
    <Modal isOpen={isOpen} onClose={onClose} label="New task" width="sm">
      <NewTaskForm onClose={onClose} onCreate={onCreate} defaultAssignee={defaultAssignee} />
    </Modal>
  );
}

function NewTaskForm({ onClose, onCreate, defaultAssignee }: Omit<NewTaskDialogProps, 'isOpen'>) {
  const [title, setTitle] = useState('');
  const [area, setArea] = useState<ClientScreen>('content');
  const [assigneeName, setAssigneeName] = useState(defaultAssignee);
  const [dueDate, setDueDate] = useState('');
  const [priority, setPriority] = useState<TaskPriority>('medium');
  const [error, setError] = useState('');
  const [isSaving, setIsSaving] = useState(false);

  const submit = async () => {
    if (!title.trim()) return setError('Describe the task.');
    setIsSaving(true);
    try {
      await onCreate({ title, area, assigneeName, dueDate: dueDate || null, priority });
      onClose();
    } catch {
      setError('We couldn’t save the task. Please try again.');
      setIsSaving(false);
    }
  };

  return (
    <DialogForm
      title={
        <>
          New <Accent>task</Accent>
        </>
      }
      onSubmit={() => void submit()}
      actions={
        <>
          <Button onClick={onClose}>Cancel</Button>
          <Button type="submit" variant="primary" isBusy={isSaving}>
            Add task
          </Button>
        </>
      }
    >
      <Field label="What needs doing?">
        <TextInput value={title} onChange={(event) => setTitle(event.target.value)} placeholder="Fix canonical tags on care templates" autoFocus />
      </Field>
      <DialogFormColumns>
        <Field label="Area">
          <Select options={AREA_OPTIONS} value={area} onChange={setArea} />
        </Field>
        <Field label="Priority">
          <Select options={PRIORITY_OPTIONS} value={priority} onChange={setPriority} />
        </Field>
      </DialogFormColumns>
      <DialogFormColumns>
        <Field label="Owner">
          <TextInput appearance="pill" value={assigneeName} onChange={(event) => setAssigneeName(event.target.value)} placeholder="Name or team" />
        </Field>
        <Field label="Due">
          <TextInput appearance="pill" type="date" value={dueDate} onChange={(event) => setDueDate(event.target.value)} />
        </Field>
      </DialogFormColumns>
      <FormError>{error}</FormError>
    </DialogForm>
  );
}
