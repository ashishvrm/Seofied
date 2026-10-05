'use client';

import type { Editor } from '@tiptap/react';
import { useState } from 'react';
import { useToast } from '@/components/ui';
import { WRITING_ASSIST_COPY, WRITING_ASSISTS, type WritingAssist } from '@/domain/content/writingAssist';
import { classNames } from '@/lib/ui/classNames';
import { contentWritingApi } from '../contentWritingApi';
import { ReviewerPopover } from './ReviewerPopover';
import styles from './EditorToolbar.module.scss';

type WritingAssistButtonsProps = { editor: Editor; clientId: string; contentId: string };

/** The ✦ buttons: each asks the AI for one addition that fixes a readiness check. */
export function WritingAssistButtons({ editor, clientId, contentId }: WritingAssistButtonsProps) {
  const { showToast } = useToast();
  const [runningAssist, setRunningAssist] = useState<WritingAssist | null>(null);
  const [isReviewerOpen, setIsReviewerOpen] = useState(false);

  const runAssist = async (assist: WritingAssist) => {
    setRunningAssist(assist);
    try {
      const { html } = await contentWritingApi.assist(clientId, contentId, assist, editor.getText());
      // "Expand" writes where the cursor is; the other additions belong at the end of the piece.
      const chain = assist === 'expand' ? editor.chain().focus() : editor.chain().focus('end');
      chain.insertContent(html).run();
      showToast(WRITING_ASSIST_COPY[assist].done);
    } catch (error) {
      showToast(error instanceof Error ? error.message : 'The AI couldn’t help with that just now.');
    } finally {
      setRunningAssist(null);
    }
  };

  return (
    <>
      {WRITING_ASSISTS.map((assist) => (
        <button
          key={assist}
          type="button"
          className={classNames(styles.tool, styles.assist)}
          disabled={runningAssist !== null}
          aria-busy={runningAssist === assist}
          onClick={() => void runAssist(assist)}
        >
          {runningAssist === assist ? 'Writing…' : `✦ ${WRITING_ASSIST_COPY[assist].label}`}
        </button>
      ))}
      <span className={styles.anchor}>
        <button type="button" className={classNames(styles.tool, styles.assist)} onClick={() => setIsReviewerOpen(true)}>
          ✦ Add reviewer
        </button>
        <ReviewerPopover
          editor={editor}
          isOpen={isReviewerOpen}
          onClose={() => setIsReviewerOpen(false)}
          onAdded={() => showToast('Added the reviewer line.')}
        />
      </span>
    </>
  );
}
