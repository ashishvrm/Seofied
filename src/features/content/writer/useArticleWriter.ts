'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { useToast } from '@/components/ui';
import { useContentMutations } from '@/data/hooks/useContentQueries';
import { ContentReadinessAnalyzer } from '@/domain/content/ContentReadinessAnalyzer';
import { firstNameOf } from '@/domain/workspace/session';
import {
  assembleArticle,
  outlineWordCount,
  type ArticleAngle,
  type ArticleResearch,
  type Audience,
  type OutlineSection,
  type SectionEditMode,
  type WritingTone,
} from '@/domain/writer/articlePlan';
import { parseDraftDocument } from '@/lib/content/parseDraftDocument';
import { ApiRequestError } from '@/lib/http/ApiClient';
import { clientLogger } from '@/lib/logging/ClientLogger';
import { useActiveClient } from '../../workspace/ActiveClientProvider';
import { useWorkspace } from '../../workspace/WorkspaceProvider';
import { writerApi } from './writerApi';

export const WRITER_STEPS = ['topic', 'research', 'outline', 'draft', 'review'] as const;
export type WriterStep = (typeof WRITER_STEPS)[number];

export type WriterTopic = { topic: string; keyword: string; monthlySearches: number | null; topicGroup: string };

export type SectionState = { html: string | null; status: 'waiting' | 'writing' | 'done' | 'failed' };

/** Everything the AI writer remembers while a piece moves from topic to reviewed draft. */
export function useArticleWriter() {
  const client = useActiveClient();
  const { session } = useWorkspace();
  const { showToast } = useToast();
  const contentMutations = useContentMutations(client.id, session.user.userId);
  const [step, setStep] = useState<WriterStep>('topic');
  const [topic, setTopic] = useState<WriterTopic | null>(null);
  const [research, setResearch] = useState<ArticleResearch | null>(null);
  const [angle, setAngle] = useState<ArticleAngle | null>(null);
  const [tone, setTone] = useState<WritingTone>('warm');
  const [audience, setAudience] = useState<Audience>('general');
  const [sections, setSections] = useState<OutlineSection[]>([]);
  const [contentId, setContentId] = useState<string | null>(null);
  const [contentSlug, setContentSlug] = useState<string | null>(null);
  const [sectionStates, setSectionStates] = useState<SectionState[]>([]);
  const [busy, setBusy] = useState<'research' | 'outline' | 'draft' | null>(null);
  const isMounted = useRef(true);

  // Set on every mount: React's development double-mount runs the cleanup once before the real mount.
  useEffect(() => {
    isMounted.current = true;
    return () => {
      isMounted.current = false;
    };
  }, []);

  const report = (error: unknown, fallback: string) => {
    if (!(error instanceof ApiRequestError)) clientLogger.error(fallback, error);
    showToast(error instanceof ApiRequestError ? error.message : fallback);
  };

  const startResearch = async (chosen: WriterTopic) => {
    setTopic(chosen);
    setResearch(null);
    setAngle(null);
    setSections([]);
    setStep('research');
    setBusy('research');
    try {
      const result = await writerApi.research(client.id, { topic: chosen.topic, keyword: chosen.keyword });
      if (!isMounted.current) return;
      setResearch(result);
      setAngle(result.angles[0] ?? null);
    } catch (error) {
      report(error, 'The research didn’t finish. Please try again.');
    } finally {
      if (isMounted.current) setBusy(null);
    }
  };

  const buildOutline = async () => {
    if (!topic || !research || !angle) return;
    setBusy('outline');
    try {
      const result = await writerApi.outline(client.id, {
        topic: topic.topic,
        keyword: topic.keyword,
        angle,
        tone,
        audience,
        questions: research.questions,
        targetWordCount: research.targetWordCount,
      });
      if (isMounted.current) setSections(result.sections);
    } catch (error) {
      report(error, 'The outline didn’t finish. Please try again.');
    } finally {
      if (isMounted.current) setBusy(null);
    }
  };

  const goToOutline = () => {
    setStep('outline');
    if (!sections.length) void buildOutline();
  };

  const persistDraft = useCallback(
    (id: string, title: string, keyword: string, states: readonly SectionState[]) => {
      const html = assembleArticle(
        title,
        states.map((state) => state.html),
      );
      const score = new ContentReadinessAnalyzer(keyword, outlineWordCount(sections)).analyze(parseDraftDocument(html)).score;
      contentMutations.saveDraft.mutate({ contentId: id, bodyHtml: html, readinessScore: score });
    },
    [contentMutations.saveDraft, sections],
  );

  const writeOne = async (id: string, index: number, mode: SectionEditMode, states: SectionState[]): Promise<SectionState[]> => {
    const writing = states.map((state, position) => (position === index ? { ...state, status: 'writing' as const } : state));
    setSectionStates(writing);
    try {
      const result = await writerApi.writeSection(client.id, id, {
        sectionIndex: index,
        targetWords: sections[index].targetWords,
        mode,
        currentHtml: states[index].html ?? '',
        tone,
        audience,
      });
      return writing.map((state, position) => (position === index ? { html: result.html, status: 'done' } : state));
    } catch (error) {
      report(error, `Section ${index + 1} didn’t finish. Try it again.`);
      return writing.map((state, position) => (position === index ? { ...state, status: states[index].html ? 'done' : 'failed' } : state));
    }
  };

  /** Creates the content piece with its brief, then writes every section in order. */
  const startDraft = async () => {
    if (!topic || !angle || !research || !sections.length) return;
    setStep('draft');
    setBusy('draft');
    try {
      const created = await contentMutations.create.mutateAsync({
        title: angle.title,
        targetKeyword: topic.keyword,
        topic: topic.topicGroup,
        dueDate: null,
        ownerName: firstNameOf(session.user),
        source: 'Written with the AI writer',
      });
      await contentMutations.saveBrief.mutateAsync({
        contentId: created.id,
        brief: { briefOutline: sections.map((section) => section.heading), briefQuestions: research.questions, targetWordCount: outlineWordCount(sections) },
      });
      setContentId(created.id);
      setContentSlug(created.slug);
      let states: SectionState[] = sections.map(() => ({ html: null, status: 'waiting' }));
      setSectionStates(states);
      for (let index = 0; index < sections.length; index++) {
        if (!isMounted.current) return;
        states = await writeOne(created.id, index, 'write', states);
        setSectionStates(states);
        persistDraft(created.id, angle.title, topic.keyword, states);
      }
    } catch (error) {
      report(error, 'We couldn’t start the draft. Please try again.');
    } finally {
      if (isMounted.current) setBusy(null);
    }
  };

  /** Rewrites, shortens, lengthens or retries one section. */
  const reworkSection = async (index: number, mode: SectionEditMode) => {
    if (!contentId || !angle || !topic) return;
    const states = await writeOne(contentId, index, mode, sectionStates);
    setSectionStates(states);
    persistDraft(contentId, angle.title, topic.keyword, states);
  };

  const articleHtml = angle
    ? assembleArticle(
        angle.title,
        sectionStates.map((state) => state.html),
      )
    : '';

  return {
    step,
    setStep,
    topic,
    research,
    angle,
    setAngle,
    tone,
    setTone,
    audience,
    setAudience,
    sections,
    setSections,
    contentId,
    contentSlug,
    sectionStates,
    busy,
    articleHtml,
    isDraftComplete: sectionStates.length > 0 && sectionStates.every((state) => state.status === 'done'),
    startResearch,
    goToOutline,
    buildOutline,
    startDraft,
    reworkSection,
  };
}

export type ArticleWriter = ReturnType<typeof useArticleWriter>;
