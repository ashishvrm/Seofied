'use client';

import { useEditorState, type Editor } from '@tiptap/react';
import { useState } from 'react';
import { classNames } from '@/lib/ui/classNames';
import { LinkPopover } from './LinkPopover';
import styles from './EditorToolbar.module.scss';

type FormatCommand = {
  label: string;
  title: string;
  isActive: (editor: Editor) => boolean;
  run: (editor: Editor) => void;
  className?: string;
};

const FORMAT_COMMANDS: readonly FormatCommand[] = [
  {
    label: 'H1',
    title: 'Title',
    isActive: (editor) => editor.isActive('heading', { level: 1 }),
    run: (editor) => editor.chain().focus().toggleHeading({ level: 1 }).run(),
  },
  {
    label: 'H2',
    title: 'Section heading',
    isActive: (editor) => editor.isActive('heading', { level: 2 }),
    run: (editor) => editor.chain().focus().toggleHeading({ level: 2 }).run(),
  },
  {
    label: 'H3',
    title: 'Sub-heading',
    isActive: (editor) => editor.isActive('heading', { level: 3 }),
    run: (editor) => editor.chain().focus().toggleHeading({ level: 3 }).run(),
  },
  { label: 'Text', title: 'Paragraph', isActive: (editor) => editor.isActive('paragraph'), run: (editor) => editor.chain().focus().setParagraph().run() },
  { label: 'B', title: 'Bold', className: 'bold', isActive: (editor) => editor.isActive('bold'), run: (editor) => editor.chain().focus().toggleBold().run() },
  {
    label: 'I',
    title: 'Italic',
    className: 'italic',
    isActive: (editor) => editor.isActive('italic'),
    run: (editor) => editor.chain().focus().toggleItalic().run(),
  },
  {
    label: 'U',
    title: 'Underline',
    className: 'underline',
    isActive: (editor) => editor.isActive('underline'),
    run: (editor) => editor.chain().focus().toggleUnderline().run(),
  },
  {
    label: '• List',
    title: 'Bulleted list',
    isActive: (editor) => editor.isActive('bulletList'),
    run: (editor) => editor.chain().focus().toggleBulletList().run(),
  },
  {
    label: '1. List',
    title: 'Numbered list',
    isActive: (editor) => editor.isActive('orderedList'),
    run: (editor) => editor.chain().focus().toggleOrderedList().run(),
  },
  { label: 'Quote', title: 'Quote', isActive: (editor) => editor.isActive('blockquote'), run: (editor) => editor.chain().focus().toggleBlockquote().run() },
];

/** Formatting controls for the draft. Buttons reflect the formatting at the cursor. */
export function EditorToolbar({ editor, children }: { editor: Editor; children?: React.ReactNode }) {
  const [isLinkOpen, setIsLinkOpen] = useState(false);
  const state = useEditorState({
    editor,
    selector: ({ editor: current }) => ({
      active: FORMAT_COMMANDS.map((command) => command.isActive(current)),
      isLink: current.isActive('link'),
      canUndo: current.can().undo(),
      canRedo: current.can().redo(),
    }),
  });

  return (
    <div className={styles.toolbar} role="toolbar" aria-label="Formatting">
      <div className={styles.group}>
        {FORMAT_COMMANDS.map((command, index) => (
          <button
            key={command.label}
            type="button"
            title={command.title}
            aria-pressed={state.active[index]}
            className={classNames(styles.tool, command.className && styles[command.className], state.active[index] && styles.active)}
            onMouseDown={(event) => event.preventDefault()}
            onClick={() => command.run(editor)}
          >
            {command.label}
          </button>
        ))}
        <span className={styles.anchor}>
          <button
            type="button"
            title="Link"
            aria-pressed={state.isLink}
            className={classNames(styles.tool, state.isLink && styles.active)}
            onMouseDown={(event) => event.preventDefault()}
            onClick={() => setIsLinkOpen(true)}
          >
            Link
          </button>
          <LinkPopover editor={editor} isOpen={isLinkOpen} onClose={() => setIsLinkOpen(false)} />
        </span>
        <button type="button" title="Undo" className={styles.tool} disabled={!state.canUndo} onClick={() => editor.chain().focus().undo().run()}>
          Undo
        </button>
        <button type="button" title="Redo" className={styles.tool} disabled={!state.canRedo} onClick={() => editor.chain().focus().redo().run()}>
          Redo
        </button>
      </div>
      {children ? (
        <>
          <span className={styles.divider} aria-hidden="true" />
          <div className={styles.group}>{children}</div>
        </>
      ) : null}
    </div>
  );
}
