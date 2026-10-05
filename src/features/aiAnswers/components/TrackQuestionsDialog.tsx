'use client';

import { useState } from 'react';
import { Accent, Button, DialogForm, Field, FormError, Modal, Text, TextArea } from '@/components/ui';
import { pluralize } from '@/lib/format/formatters';

const MAX_QUESTION_LENGTH = 300;

type TrackQuestionsDialogProps = { isOpen: boolean; onClose: () => void; onTrack: (questions: string[]) => void };

/** Adds questions for the AI-answer tracker to ask every assistant daily. */
export function TrackQuestionsDialog({ isOpen, onClose, onTrack }: TrackQuestionsDialogProps) {
  return (
    <Modal isOpen={isOpen} onClose={onClose} label="Track more questions" width="sm">
      <TrackQuestionsForm onClose={onClose} onTrack={onTrack} />
    </Modal>
  );
}

function TrackQuestionsForm({ onClose, onTrack }: Omit<TrackQuestionsDialogProps, 'isOpen'>) {
  const [text, setText] = useState('');
  const [error, setError] = useState('');
  const questions = [
    ...new Set(
      text
        .split('\n')
        .map((line) => line.trim())
        .filter((line) => line.length > 3 && line.length <= MAX_QUESTION_LENGTH),
    ),
  ];

  const submit = () => {
    if (!questions.length) return setError('Add at least one question, one per line.');
    onTrack(questions);
    onClose();
  };

  return (
    <DialogForm
      title={
        <>
          Track more <Accent>questions</Accent>
        </>
      }
      description="Seofied asks every assistant these questions daily and records who gets recommended."
      onSubmit={submit}
      actions={
        <>
          <Button onClick={onClose}>Cancel</Button>
          <Button type="submit" variant="primary" disabled={!questions.length}>
            {questions.length ? `Track ${pluralize(questions.length, 'question')}` : 'Track questions'}
          </Button>
        </>
      }
    >
      <Field label="Questions, one per line">
        <TextArea
          value={text}
          onChange={(event) => setText(event.target.value)}
          rows={6}
          placeholder={'Which online therapy takes Cigna?\nHow fast can I see a psychiatrist online?'}
          autoFocus
        />
      </Field>
      <Text variant="caption">Write them the way a customer would ask an assistant.</Text>
      <FormError>{error}</FormError>
    </DialogForm>
  );
}
