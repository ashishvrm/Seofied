'use client';

import type { KeywordOpportunity } from '@/domain/datasets/opportunityDatasets';
import { workingTitle } from '@/domain/opportunities/keywordOpportunity';
import { useWorkActions } from '../workspace/useWorkActions';

const OPPORTUNITY_SOURCE = 'From Opportunities';

/** Opportunities' next steps: track keywords in Rankings, plan content for them, or hand off a task. */
export function useOpportunityActions() {
  const { addTask, addContentIdea, trackKeywords } = useWorkActions();

  const track = (opportunities: readonly KeywordOpportunity[]) =>
    trackKeywords(opportunities.map((opportunity) => ({ keyword: opportunity.keyword, tag: opportunity.topic })));

  /** One content idea covering the keywords (the first one is its target). */
  const planContent = (opportunities: readonly KeywordOpportunity[]) => {
    const [lead] = opportunities;
    if (!lead) return;
    addContentIdea({
      title: workingTitle(lead.keyword),
      targetKeyword: lead.keyword,
      topic: lead.topic,
      source: opportunities.length > 1 ? `${OPPORTUNITY_SOURCE} · covers ${opportunities.length} keywords` : OPPORTUNITY_SOURCE,
    });
  };

  const planTopic = (topic: string, leadKeyword: string) =>
    addContentIdea(
      { title: `${topic}: topic plan`, targetKeyword: leadKeyword, topic, source: OPPORTUNITY_SOURCE },
      `Topic plan for “${topic}” added to Content.`,
    );

  return { track, planContent, planTopic, createTask: addTask };
}
