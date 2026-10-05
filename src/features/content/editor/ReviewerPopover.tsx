'use client';

import type { Editor } from '@tiptap/react';
import { useState } from 'react';
import { Field, FormError, TextInput } from '@/components/ui';
import { EditorPopoverForm } from './EditorPopoverForm';

const reviewMonth = new Intl.DateTimeFormat('en-US', { month: 'long', year: 'numeric' });

/** Adds the "Reviewed by … · Month Year" line that readers and AI assistants look for. */
export function ReviewerPopover({ editor, isOpen, onClose, onAdded }: { editor: Editor; isOpen: boolean; onClose: () => void; onAdded: () => void }) {
  if (!isOpen) return null;
  return <ReviewerForm editor={editor} onClose={onClose} onAdded={onAdded} />;
}

function ReviewerForm({ editor, onClose, onAdded }: { editor: Editor; onClose: () => void; onAdded: () => void }) {
  const [reviewer, setReviewer] = useState('');
  const [error, setError] = useState('');

  const addReviewerLine = () => {
    const name = reviewer.trim();
    if (!name) return setError('Who reviewed this piece?');
    // Inserted as a text node, never as HTML, so a name can't inject markup.
    editor
      .chain()
      .focus('end')
      .insertContent({
        type: 'paragraph',
        content: [{ type: 'text', marks: [{ type: 'italic' }], text: `Reviewed by ${name} · ${reviewMonth.format(new Date())}` }],
      })
      .run();
    onAdded();
    onClose();
  };

  return (
    <EditorPopoverForm isOpen onClose={onClose} label="Add reviewer" submitLabel="Add reviewer" onSubmit={addReviewerLine}>
      <Field label="Reviewer and credentials">
        <TextInput appearance="pill" value={reviewer} onChange={(event) => setReviewer(event.target.value)} placeholder="Dr. Lena Ortiz, PsyD" autoFocus />
      </Field>
      <FormError>{error}</FormError>
    </EditorPopoverForm>
  );
}
