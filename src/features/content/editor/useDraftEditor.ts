'use client';

import { useEditor, type Editor } from '@tiptap/react';
import StarterKit from '@tiptap/starter-kit';
import { Placeholder } from '@tiptap/extensions';
import { useCallback, useEffect, useRef, useState } from 'react';
import { clientLogger } from '@/lib/logging/ClientLogger';

export type SaveState = 'saved' | 'unsaved' | 'saving' | 'failed';

const AUTOSAVE_DELAY_MS = 1200;

type DraftEditorOptions = {
  initialHtml: string;
  isEditable: boolean;
  /** True when the content came from AI and hasn't been saved yet. */
  startsUnsaved: boolean;
  onSave: (html: string) => Promise<unknown>;
};

export type DraftEditor = {
  editor: Editor | null;
  html: string;
  saveState: SaveState;
  /** Saves now if there are unsaved changes (closing the editor, sending for review). */
  flush: () => Promise<void>;
};

/** A rich-text editor for a draft that autosaves shortly after the person stops typing. */
export function useDraftEditor({ initialHtml, isEditable, startsUnsaved, onSave }: DraftEditorOptions): DraftEditor {
  const [html, setHtml] = useState(initialHtml);
  const [saveState, setSaveState] = useState<SaveState>(startsUnsaved ? 'unsaved' : 'saved');
  const pendingHtml = useRef<string | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const onSaveRef = useRef(onSave);

  useEffect(() => {
    onSaveRef.current = onSave;
  }, [onSave]);

  const flush = useCallback(async () => {
    if (timer.current) clearTimeout(timer.current);
    const toSave = pendingHtml.current;
    if (toSave === null) return;
    pendingHtml.current = null;
    setSaveState('saving');
    try {
      await onSaveRef.current(toSave);
      setSaveState(pendingHtml.current === null ? 'saved' : 'unsaved');
    } catch (error) {
      pendingHtml.current ??= toSave;
      setSaveState('failed');
      clientLogger.error('Draft autosave failed', error);
    }
  }, []);

  const scheduleSave = useCallback(
    (nextHtml: string) => {
      pendingHtml.current = nextHtml;
      setSaveState('unsaved');
      if (timer.current) clearTimeout(timer.current);
      timer.current = setTimeout(() => void flush(), AUTOSAVE_DELAY_MS);
    },
    [flush],
  );

  const editor = useEditor({
    extensions: [
      StarterKit.configure({
        heading: { levels: [1, 2, 3] },
        code: false,
        codeBlock: false,
        link: { openOnClick: false, autolink: true, defaultProtocol: 'https', HTMLAttributes: { rel: 'noopener noreferrer nofollow', target: null } },
      }),
      Placeholder.configure({ placeholder: 'Start writing — or use ✦ Write the first draft to start from the brief.' }),
    ],
    content: initialHtml,
    editable: isEditable,
    immediatelyRender: false,
    // AI drafts are saved as soon as the editor has loaded them (in the editor's normalized form).
    onCreate: ({ editor: created }) => {
      if (startsUnsaved) scheduleSave(created.getHTML());
    },
    onUpdate: ({ editor: updated }) => {
      const nextHtml = updated.getHTML();
      setHtml(nextHtml);
      scheduleSave(nextHtml);
    },
  });

  // Anything still unsaved is saved when the editor closes.
  useEffect(() => () => void flush(), [flush]);

  return { editor, html, saveState, flush };
}
