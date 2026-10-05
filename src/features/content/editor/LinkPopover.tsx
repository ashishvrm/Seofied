'use client';

import type { Editor } from '@tiptap/react';
import { useState } from 'react';
import { Button, Field, FormError, TextInput } from '@/components/ui';
import { EditorPopoverForm } from './EditorPopoverForm';

const SAFE_LINK = /^(https?:\/\/|\/|#|mailto:)/i;

/** Adds, changes or removes the link on the selected text. */
export function LinkPopover({ editor, isOpen, onClose }: { editor: Editor; isOpen: boolean; onClose: () => void }) {
  if (!isOpen) return null;
  return <LinkForm editor={editor} onClose={onClose} />;
}

function LinkForm({ editor, onClose }: { editor: Editor; onClose: () => void }) {
  const [href, setHref] = useState<string>(() => editor.getAttributes('link').href ?? '');
  const [error, setError] = useState('');

  const apply = () => {
    const trimmed = href.trim();
    if (!trimmed) return remove();
    const normalized = SAFE_LINK.test(trimmed) ? trimmed : `https://${trimmed}`;
    if (!URL.canParse(normalized, window.location.origin)) return setError('Enter a web address, like https://example.com/page.');
    editor.chain().focus().extendMarkRange('link').setLink({ href: normalized }).run();
    onClose();
  };

  const remove = () => {
    editor.chain().focus().extendMarkRange('link').unsetLink().run();
    onClose();
  };

  return (
    <EditorPopoverForm
      isOpen
      onClose={onClose}
      label="Link"
      submitLabel="Apply"
      onSubmit={apply}
      secondaryAction={
        editor.isActive('link') ? (
          <Button size="sm" variant="ghost" onClick={remove}>
            Remove link
          </Button>
        ) : null
      }
    >
      <Field label="Link to">
        <TextInput appearance="pill" value={href} onChange={(event) => setHref(event.target.value)} placeholder="https://… or /page" autoFocus />
      </Field>
      <FormError>{error}</FormError>
    </EditorPopoverForm>
  );
}
