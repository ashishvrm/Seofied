'use client';

import { EditorContent } from '@tiptap/react';
import { useCallback, useState } from 'react';
import { Button, Modal } from '@/components/ui';
import { useContentMutations } from '@/data/hooks/useContentQueries';
import { ContentReadinessAnalyzer } from '@/domain/content/ContentReadinessAnalyzer';
import { stageLabel, type ContentItem } from '@/domain/content/contentItem';
import { parseDraftDocument } from '@/lib/content/parseDraftDocument';
import { classNames } from '@/lib/ui/classNames';
import { useReadinessReport } from '../useReadinessReport';
import { BriefPanel } from './BriefPanel';
import { EditorToolbar } from './EditorToolbar';
import { ReadinessPanel } from './ReadinessPanel';
import { useDraftEditor, type SaveState } from './useDraftEditor';
import { WritingAssistButtons } from './WritingAssistButtons';
import styles from './ContentEditor.module.scss';

const SAVE_STATE_LABELS: Record<SaveState, string> = {
  saved: 'All changes saved',
  unsaved: 'Unsaved changes',
  saving: 'Saving…',
  failed: 'Couldn’t save — keep this open and we’ll retry',
};

const WIDE_ENOUGH_FOR_BRIEF_PX = 1300;
const WIDE_ENOUGH_FOR_SCORE_PX = 1000;

export type EditorSession = {
  item: ContentItem;
  /** Set when the editor opens on a freshly generated draft that isn't saved yet. */
  generatedHtml?: string;
};

type ContentEditorProps = {
  session: EditorSession;
  clientId: string;
  clientName: string;
  userId: string;
  canEdit: boolean;
  onClose: () => void;
  onSendForReview: (item: ContentItem) => void;
};

/** The full-screen writing space: brief, rich-text draft with AI helpers, and the live score. */
export function ContentEditor({ session, clientId, clientName, userId, canEdit, onClose, onSendForReview }: ContentEditorProps) {
  const { item } = session;
  const { saveDraft, moveToStage } = useContentMutations(clientId, userId);
  const [isBriefOpen, setIsBriefOpen] = useState(() => window.innerWidth >= WIDE_ENOUGH_FOR_BRIEF_PX);
  const [isScoreOpen, setIsScoreOpen] = useState(() => window.innerWidth >= WIDE_ENOUGH_FOR_SCORE_PX);

  const saveHtml = async (html: string) => {
    const score = new ContentReadinessAnalyzer(item.targetKeyword, item.targetWordCount).analyze(parseDraftDocument(html)).score;
    await saveDraft.mutateAsync({ contentId: item.id, bodyHtml: html, readinessScore: score });
    if (item.stage === 'idea' || item.stage === 'brief_ready') moveToStage.mutate({ contentId: item.id, stage: 'drafting' });
  };

  const { editor, html, saveState, flush } = useDraftEditor({
    initialHtml: session.generatedHtml ?? item.bodyHtml ?? '',
    isEditable: canEdit,
    startsUnsaved: Boolean(session.generatedHtml),
    onSave: saveHtml,
  });
  const report = useReadinessReport(item, html);
  const readDraftText = useCallback(() => editor?.getText() ?? '', [editor]);

  const close = async () => {
    await flush();
    onClose();
  };

  const sendForReview = async () => {
    await flush();
    onSendForReview(item);
  };

  return (
    <Modal isOpen onClose={() => void close()} label={`Editing ${item.title}`} placement="fullscreen">
      <header className={styles.header}>
        <Button variant="ghost" size="sm" onClick={() => void close()}>
          ← Back to board
        </Button>
        <div className={styles.heading}>
          <span className={styles.title}>{item.title}</span>
          <span className={styles.status}>
            {stageLabel(item.stage)} · {canEdit ? SAVE_STATE_LABELS[saveState] : 'Read only'} · {clientName}
          </span>
        </div>
        <div className={styles.toggles}>
          <Button size="sm" variant={isBriefOpen ? 'secondary' : 'ghost'} aria-pressed={isBriefOpen} onClick={() => setIsBriefOpen((open) => !open)}>
            Brief
          </Button>
          <Button size="sm" variant={isScoreOpen ? 'secondary' : 'ghost'} aria-pressed={isScoreOpen} onClick={() => setIsScoreOpen((open) => !open)}>
            Score {report?.score ?? 0}
          </Button>
        </div>
        {canEdit && item.stage !== 'in_review' && item.stage !== 'published' ? (
          <Button variant="primary" size="sm" onClick={() => void sendForReview()}>
            Send for review
          </Button>
        ) : null}
      </header>
      <div className={styles.workspace}>
        {isBriefOpen ? <BriefPanel item={item} /> : null}
        <div className={styles.writingArea}>
          {editor && canEdit ? (
            <EditorToolbar editor={editor}>
              <WritingAssistButtons editor={editor} clientId={clientId} contentId={item.id} />
            </EditorToolbar>
          ) : null}
          <div className={styles.page}>
            <EditorContent editor={editor} className={classNames(styles.prose, !canEdit && styles.readOnly)} />
          </div>
        </div>
        {isScoreOpen ? (
          <ReadinessPanel
            report={report}
            targetWordCount={item.targetWordCount}
            clientId={clientId}
            contentId={item.id}
            canEdit={canEdit}
            readDraftText={readDraftText}
          />
        ) : null}
      </div>
    </Modal>
  );
}
