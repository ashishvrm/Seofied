'use client';

import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import { useEffect, useRef } from 'react';
import { Accent, Button, Card, EmptyState, Page, ScreenHero } from '@/components/ui';
import { classNames } from '@/lib/ui/classNames';
import { useWorkspace } from '../../workspace/WorkspaceProvider';
import { DraftStep } from './steps/DraftStep';
import { OutlineStep } from './steps/OutlineStep';
import { ResearchStep } from './steps/ResearchStep';
import { ReviewStep } from './steps/ReviewStep';
import { TopicStep } from './steps/TopicStep';
import { useArticleWriter, WRITER_STEPS, type ArticleWriter, type WriterStep } from './useArticleWriter';
import styles from './WriterScreen.module.scss';

const STEP_LABELS: Record<WriterStep, string> = { topic: 'Topic', research: 'Research', outline: 'Outline', draft: 'Draft', review: 'Review' };

/** Research, outline and draft an article with AI, saved to Content as it's written. */
export function WriterScreen() {
  const { permissions } = useWorkspace();
  const writer = useArticleWriter();
  useStartFromLink(writer, permissions.canEditClientData);

  return (
    <Page>
      <ScreenHero
        eyebrow="AI writer"
        context="Research, outline and draft — reviewed by your team"
        title={
          <>
            From topic to <Accent>publish-ready</Accent> draft.
          </>
        }
        description="Pick a topic, check what people ask, shape the outline, and let the AI write it section by section. The draft lands on your Content board."
      />
      {permissions.canEditClientData ? (
        <>
          <StepTrail writer={writer} />
          {writer.step === 'topic' ? <TopicStep onChoose={(topic) => void writer.startResearch(topic)} /> : null}
          {writer.step === 'research' ? (
            <ResearchStep topic={writer.topic?.topic ?? ''} research={writer.research} isResearching={writer.busy === 'research'} />
          ) : null}
          {writer.step === 'outline' ? <OutlineStep writer={writer} /> : null}
          {writer.step === 'draft' ? <DraftStep writer={writer} /> : null}
          {writer.step === 'review' ? <ReviewStep writer={writer} /> : null}
          <StepControls writer={writer} />
        </>
      ) : (
        <Card>
          <EmptyState message="You can read this client’s content but not write it. Ask an editor to draft with the AI writer." />
        </Card>
      )}
    </Page>
  );
}

/**
 * Topic research links here with ?topic=…&keyword=…&group=…: start researching that topic right
 * away, once, and tidy the address so a reload doesn't start again.
 */
function useStartFromLink(writer: ArticleWriter, canWrite: boolean) {
  const searchParams = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();
  const hasStarted = useRef(false);
  const topic = searchParams.get('topic')?.trim() ?? '';
  const keyword = searchParams.get('keyword')?.trim() ?? '';
  const group = searchParams.get('group')?.trim() ?? '';

  useEffect(() => {
    if (hasStarted.current || !canWrite || !topic || writer.step !== 'topic') return;
    hasStarted.current = true;
    router.replace(pathname, { scroll: false });
    void writer.startResearch({ topic, keyword: (keyword || topic).toLowerCase(), monthlySearches: null, topicGroup: group });
  }, [canWrite, group, keyword, pathname, router, topic, writer]);
}

/** Once drafting starts, the topic, research and outline are fixed: the piece already exists. */
function reachableSteps(writer: ArticleWriter): ReadonlySet<WriterStep> {
  if (writer.contentId) return new Set<WriterStep>(writer.isDraftComplete ? ['draft', 'review'] : ['draft']);
  const reachable = new Set<WriterStep>(['topic']);
  if (writer.topic) reachable.add('research');
  if (writer.research) reachable.add('outline');
  return reachable;
}

function StepTrail({ writer }: { writer: ArticleWriter }) {
  const reachable = reachableSteps(writer);
  return (
    <ol className={styles.steps} aria-label="Writer steps">
      {WRITER_STEPS.map((step, index) => (
        <li key={step}>
          <button
            type="button"
            className={classNames(styles.step, step === writer.step && styles.current)}
            aria-current={step === writer.step ? 'step' : undefined}
            disabled={!reachable.has(step) || step === writer.step}
            onClick={() => writer.setStep(step)}
          >
            <span className={styles.stepNumber}>{index + 1}</span>
            {STEP_LABELS[step]}
          </button>
        </li>
      ))}
    </ol>
  );
}

function StepControls({ writer }: { writer: ArticleWriter }) {
  const next = nextAction(writer);
  const canGoBack = writer.step === 'research' || (writer.step === 'outline' && !writer.contentId) || writer.step === 'review';
  const previous: Record<WriterStep, WriterStep> = { topic: 'topic', research: 'topic', outline: 'research', draft: 'outline', review: 'draft' };
  if (writer.step === 'topic') return null;
  return (
    <div className={styles.controls}>
      {canGoBack ? <Button onClick={() => writer.setStep(previous[writer.step])}>← Back</Button> : <span />}
      {next ? (
        <Button variant="primary" onClick={next.run} disabled={!next.isReady} isBusy={writer.busy !== null && writer.step !== 'draft'}>
          {next.label}
        </Button>
      ) : null}
    </div>
  );
}

function nextAction(writer: ArticleWriter): { label: string; isReady: boolean; run: () => void } | null {
  switch (writer.step) {
    case 'research':
      return { label: 'Choose an angle →', isReady: writer.research !== null, run: writer.goToOutline };
    case 'outline':
      return {
        label: 'Write the draft →',
        isReady: writer.sections.length >= 3 && writer.angle !== null && writer.busy === null,
        run: () => void writer.startDraft(),
      };
    case 'draft':
      return { label: 'Review →', isReady: writer.isDraftComplete && writer.busy === null, run: () => writer.setStep('review') };
    default:
      return null;
  }
}
