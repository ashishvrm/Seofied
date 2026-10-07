'use client';

import { useState } from 'react';
import { Accent, Badge, Button, Card, CardHeader, Checkbox, DialogForm, EmptyState, Modal, Text, TextArea } from '@/components/ui';
import type { BusinessQuestion } from '@/domain/businessProfiles/businessQuestions';
import type { FaqDraft } from '@/domain/businessProfiles/writingRequests';
import { formatRelativeTime } from '@/lib/format/formatters';
import type { useBusinessProfileActions } from '../useBusinessProfileActions';
import styles from './QuestionsTab.module.scss';

type BusinessProfileActions = ReturnType<typeof useBusinessProfileActions>;

type QuestionsTabProps = {
  questions: readonly BusinessQuestion[];
  /** The location FAQs are added to; null for all locations. */
  scopeLocationId: string | null;
  locationName: (locationId: string | null) => string;
  canEdit: boolean;
  actions: BusinessProfileActions;
};

/** Public questions on the profiles, answered with AI help, plus owner FAQs. */
export function QuestionsTab({ questions, scopeLocationId, locationName, canEdit, actions }: QuestionsTabProps) {
  const [faqDrafts, setFaqDrafts] = useState<FaqDraft[] | null>(null);
  const [isWritingFaqs, setIsWritingFaqs] = useState(false);
  const unanswered = questions.filter((question) => !question.answer);

  const suggestFaqs = async () => {
    setIsWritingFaqs(true);
    const drafts = await actions.writeFaqs(scopeLocationId);
    setIsWritingFaqs(false);
    if (drafts.length) setFaqDrafts(drafts);
  };

  return (
    <Card>
      <CardHeader
        title="Questions on your profiles"
        description={`${unanswered.length} unanswered · answers sync to Google once Google Business Profile is connected`}
        action={
          canEdit ? (
            <Button size="sm" onClick={() => void suggestFaqs()} isBusy={isWritingFaqs}>
              ✦ Add common FAQs
            </Button>
          ) : undefined
        }
      />
      {questions.length ? (
        <ul className={styles.questions}>
          {questions.map((question) => (
            <QuestionRow key={question.id} question={question} locationName={locationName(question.locationId)} canEdit={canEdit} actions={actions} />
          ))}
        </ul>
      ) : (
        <EmptyState message="No questions yet. Add common FAQs so people find answers before they call." />
      )}
      <FaqReviewDialog
        drafts={faqDrafts}
        isSaving={actions.isSaving.question}
        onAdd={(faqs) => actions.addFaqs(faqs, scopeLocationId, { onDone: () => setFaqDrafts(null) })}
        onClose={() => setFaqDrafts(null)}
      />
    </Card>
  );
}

type QuestionRowProps = { question: BusinessQuestion; locationName: string; canEdit: boolean; actions: BusinessProfileActions };

function QuestionRow({ question, locationName, canEdit, actions }: QuestionRowProps) {
  const [answer, setAnswer] = useState('');
  const [isWriting, setIsWriting] = useState(false);

  const suggest = async () => {
    setIsWriting(true);
    const text = await actions.write({ kind: 'answer', questionId: question.id });
    setIsWriting(false);
    if (text) setAnswer(text);
  };

  return (
    <li className={styles.question}>
      <span className={styles.questionHeader}>
        <span className={styles.questionText}>{question.question}</span>
        <Badge color={question.answer ? 'success' : 'danger'}>{question.isOwnerQuestion ? 'Owner FAQ' : question.answer ? 'Answered' : 'Unanswered'}</Badge>
      </span>
      <Text variant="meta">
        {locationName} · {formatRelativeTime(question.askedAt)}
      </Text>
      {question.answer ? <p className={styles.answer}>{question.answer}</p> : null}
      {!question.answer && canEdit ? (
        <>
          <TextArea
            value={answer}
            onChange={(event) => setAnswer(event.target.value)}
            rows={3}
            placeholder="Write an answer, or let the AI suggest one."
            aria-label="Answer"
          />
          <span className={styles.actions}>
            <Button size="sm" onClick={() => void suggest()} isBusy={isWriting}>
              ✦ Suggest answer
            </Button>
            <Button
              size="sm"
              variant="primary"
              disabled={!answer.trim()}
              isBusy={actions.isSaving.question}
              onClick={() => actions.answerQuestion(question.id, answer)}
            >
              Save answer
            </Button>
          </span>
        </>
      ) : null}
    </li>
  );
}

type FaqReviewDialogProps = { drafts: FaqDraft[] | null; isSaving: boolean; onAdd: (faqs: FaqDraft[]) => void; onClose: () => void };

/** AI-written FAQs are reviewed before they go on the profile: untick any that aren't right. */
function FaqReviewDialog({ drafts, isSaving, onAdd, onClose }: FaqReviewDialogProps) {
  return (
    <Modal isOpen={drafts !== null} onClose={onClose} label="Review FAQs" width="lg">
      {drafts ? <FaqReviewForm drafts={drafts} isSaving={isSaving} onAdd={onAdd} onClose={onClose} /> : null}
    </Modal>
  );
}

function FaqReviewForm({ drafts, isSaving, onAdd, onClose }: Omit<FaqReviewDialogProps, 'drafts'> & { drafts: FaqDraft[] }) {
  const [included, setIncluded] = useState<ReadonlySet<number>>(() => new Set(drafts.map((_, index) => index)));
  const chosen = drafts.filter((_, index) => included.has(index));

  const toggle = (index: number, isIncluded: boolean) =>
    setIncluded((current) => {
      const next = new Set(current);
      if (isIncluded) next.add(index);
      else next.delete(index);
      return next;
    });

  return (
    <DialogForm
      title={
        <>
          Review the <Accent>FAQs</Accent>
        </>
      }
      description="Check every answer is true for this business before adding it. Untick any that aren’t."
      onSubmit={() => onAdd(chosen)}
      actions={
        <>
          <Button onClick={onClose}>Cancel</Button>
          <Button type="submit" variant="primary" disabled={!chosen.length} isBusy={isSaving}>
            Add {chosen.length} FAQs
          </Button>
        </>
      }
    >
      <ul className={styles.drafts}>
        {drafts.map((draft, index) => (
          <li key={draft.question}>
            <label className={styles.draft}>
              <Checkbox checked={included.has(index)} onChange={(isIncluded) => toggle(index, isIncluded)} label={draft.question} />
              <span className={styles.draftText}>
                <span className={styles.questionText}>{draft.question}</span>
                <span className={styles.answer}>{draft.answer}</span>
              </span>
            </label>
          </li>
        ))}
      </ul>
    </DialogForm>
  );
}
