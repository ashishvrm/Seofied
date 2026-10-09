'use client';

import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import { useState } from 'react';
import { QueryBoundary } from '@/components/data/QueryBoundary';
import { Accent, Button, Cluster, Page, ScreenHero, SegmentedControl, useToast } from '@/components/ui';
import { useContentMutations, useContentQuery } from '@/data/hooks/useContentQueries';
import { ContentPipeline } from '@/domain/content/ContentPipeline';
import { hasDraft, nextStage, stageLabel, type ContentItem, type NewContentItem } from '@/domain/content/contentItem';
import type { NewTask } from '@/domain/tasks/task';
import { firstNameOf } from '@/domain/workspace/session';
import { pluralize } from '@/lib/format/formatters';
import { useActiveClient } from '../workspace/ActiveClientProvider';
import { useWorkspace } from '../workspace/WorkspaceProvider';
import { ContentBoard } from './components/ContentBoard';
import { ContentCalendar } from './components/ContentCalendar';
import { ContentDetail } from './components/ContentDetail';
import { NewContentDialog } from './components/NewContentDialog';
import { SendForReviewDialog } from './components/SendForReviewDialog';
import { TopicFilter } from './components/TopicFilter';
import { contentWritingApi } from './contentWritingApi';
import { ContentEditor, type EditorSession } from './editor/ContentEditor';
import styles from './ContentScreen.module.scss';

type ContentView = 'board' | 'calendar';

const VIEWS: readonly { value: ContentView; label: string }[] = [
  { value: 'board', label: 'Board' },
  { value: 'calendar', label: 'Calendar' },
];

/** The content pipeline: ideas to published pieces, with AI briefs, drafts and a live readiness score. */
export function ContentScreen() {
  const client = useActiveClient();
  const { session, permissions } = useWorkspace();
  const contentQuery = useContentQuery(client.id);
  const mutations = useContentMutations(client.id, session.user.userId);
  const { showToast } = useToast();
  const [view, setView] = useState<ContentView>('board');
  const [topic, setTopic] = useState<string | null>(null);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [editorSession, setEditorSession] = useState<EditorSession | null>(null);
  const [reviewItem, setReviewItem] = useState<ContentItem | null>(null);
  const [isCreating, setIsCreating] = useState(false);
  const [runningStep, setRunningStep] = useState<'brief' | 'draft' | null>(null);
  const canEdit = permissions.canEditClientData;
  const router = useRouter();
  const pathname = usePathname();
  // ?open=<slug> (from the AI writer) opens that piece in the editor until it's closed.
  const linkedSlug = useSearchParams().get('open');
  const linkedItem = linkedSlug ? contentQuery.data?.find((item) => item.slug === linkedSlug) : undefined;
  const activeSession = editorSession ?? (linkedItem ? { item: linkedItem } : null);
  const closeEditor = () => {
    setEditorSession(null);
    if (linkedSlug) router.replace(pathname, { scroll: false });
  };

  const buildBrief = async (item: ContentItem) => {
    setRunningStep('brief');
    try {
      const brief = await contentWritingApi.buildBrief(client.id, item.id);
      mutations.updateCachedItem(item.id, {
        briefOutline: brief.outline,
        briefQuestions: brief.questions,
        targetWordCount: brief.targetWordCount,
        stage: 'brief_ready',
      });
      showToast('Brief ready: outline, questions and a target length.');
    } catch (error) {
      showToast(messageOf(error));
    } finally {
      setRunningStep(null);
    }
  };

  const writeFirstDraft = async (item: ContentItem) => {
    setRunningStep('draft');
    try {
      const { html } = await contentWritingApi.writeFirstDraft(client.id, item.id);
      setEditorSession({ item, generatedHtml: html });
      showToast('Draft written from the brief. Review it before it goes to the client.');
    } catch (error) {
      showToast(messageOf(error));
    } finally {
      setRunningStep(null);
    }
  };

  const advance = (item: ContentItem) => {
    const following = nextStage(item.stage);
    if (!following) return;
    if (following === 'in_review') return setReviewItem(item);
    mutations.moveToStage.mutate({ contentId: item.id, stage: following });
    showToast(`Moved to ${stageLabel(following)}.`);
  };

  const sendForReview = async (item: ContentItem, reviewTask: NewTask) => {
    await mutations.sendForReview.mutateAsync({ contentId: item.id, reviewTask });
    showToast(`Sent to ${reviewTask.assigneeName} for review — it’s on their task list.`);
  };

  const createPiece = async (item: NewContentItem) => {
    const created = await mutations.create.mutateAsync(item);
    setSelectedId(created.id);
    showToast('Idea added. Build the brief when you’re ready.');
  };

  return (
    <Page>
      <QueryBoundary query={contentQuery} loadingMessage="Loading content…">
        {(items) => {
          const pipeline = new ContentPipeline(items);
          const visible = pipeline.withTopic(topic);
          const selected = pipeline.find(selectedId) ?? visible.items.find((item) => item.stage !== 'published') ?? visible.items[0];
          const briefsReady = pipeline.inStage('brief_ready').filter((item) => !hasDraft(item)).length;
          return (
            <>
              <ScreenHero
                eyebrow="Content"
                context="Briefs and drafts built from your opportunities"
                title={
                  briefsReady ? (
                    <>
                      <Accent>{pluralize(briefsReady, 'brief')}</Accent> {briefsReady === 1 ? 'is' : 'are'} ready to write.
                    </>
                  ) : (
                    <>
                      <Accent>{pluralize(pipeline.countInStage('in_review'), 'piece')}</Accent> in review, {pipeline.countInStage('drafting')} drafting.
                    </>
                  )
                }
                description="Each one comes with an outline, the questions people ask AI assistants, and a score that tells you when it’s ready."
              >
                {canEdit ? (
                  <Cluster>
                    <Button variant="primary" onClick={() => setIsCreating(true)}>
                      New piece +
                    </Button>
                  </Cluster>
                ) : null}
              </ScreenHero>

              <div className={styles.controls}>
                <TopicFilter topics={pipeline.topics()} selected={topic} onChange={setTopic} />
                <SegmentedControl options={VIEWS} value={view} onChange={setView} label="Content view" />
              </div>

              {view === 'board' ? (
                <ContentBoard pipeline={visible} selectedId={selected?.id ?? null} onSelect={(item) => setSelectedId(item.id)} />
              ) : (
                <ContentCalendar pipeline={visible} selectedId={selected?.id ?? null} onSelect={(item) => setSelectedId(item.id)} />
              )}

              {selected ? (
                <ContentDetail
                  item={selected}
                  actions={{
                    canEdit,
                    isBuildingBrief: runningStep === 'brief',
                    isWritingDraft: runningStep === 'draft',
                    onBuildBrief: () => void buildBrief(selected),
                    onWriteFirstDraft: () => void writeFirstDraft(selected),
                    onOpenEditor: () => setEditorSession({ item: selected }),
                    onAdvance: () => advance(selected),
                  }}
                />
              ) : null}

              <NewContentDialog
                isOpen={isCreating}
                onClose={() => setIsCreating(false)}
                onCreate={createPiece}
                defaultOwner={firstNameOf(session.user)}
                topics={pipeline.topics().map((summary) => summary.topic)}
              />
            </>
          );
        }}
      </QueryBoundary>

      {activeSession ? (
        <ContentEditor
          key={activeSession.item.id}
          session={{ ...activeSession, item: contentQuery.data?.find((item) => item.id === activeSession.item.id) ?? activeSession.item }}
          clientId={client.id}
          clientName={client.name}
          userId={session.user.userId}
          canEdit={canEdit}
          onClose={closeEditor}
          onSendForReview={(item) => {
            closeEditor();
            setReviewItem(item);
          }}
        />
      ) : null}
      <SendForReviewDialog
        item={reviewItem}
        clientId={client.id}
        workspaceId={session.membership.workspaceId}
        onClose={() => setReviewItem(null)}
        onSend={sendForReview}
      />
    </Page>
  );
}

function messageOf(error: unknown): string {
  return error instanceof Error ? error.message : 'Something went wrong. Please try again.';
}
