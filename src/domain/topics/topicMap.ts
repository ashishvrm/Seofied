import { z } from 'zod';
import { aiList, aiText } from '../ai/aiSchemas';
import { FUNNEL_STAGE_KEYS } from '../funnels/funnelMetrics';

export const SEARCH_INTENTS = ['informational', 'commercial', 'transactional', 'navigational'] as const;
export type SearchIntent = (typeof SEARCH_INTENTS)[number];

export const SEARCH_INTENT_LABELS: Record<SearchIntent, string> = {
  informational: 'Learning',
  commercial: 'Comparing',
  transactional: 'Ready to act',
  navigational: 'Looking for a brand',
};

/** The seed is level 1; nodes can be expanded down to level 5. */
export const MAX_TOPIC_DEPTH = 4;
export const MAX_TOPIC_NODES = 400;

/** What the AI says about one topic or search. */
export const topicIdeaSchema = z.object({
  label: aiText(90),
  /** The phrase people would type into Google. */
  keyword: aiText(120),
  intent: z.enum(SEARCH_INTENTS),
  stage: z.enum(FUNNEL_STAGE_KEYS),
  summary: aiText(240, 0),
  questions: aiList(aiText(160, 3), 0, 5).default([]),
});

export type TopicIdea = z.infer<typeof topicIdeaSchema>;

export const topicNodeSchema = topicIdeaSchema.extend({
  id: z.string().min(1).max(40),
  parentId: z.string().min(1).max(40).nullable(),
  depth: z.number().int().min(0).max(MAX_TOPIC_DEPTH),
});

export type TopicNode = z.infer<typeof topicNodeSchema>;

export const topicNodesSchema = z.array(topicNodeSchema).min(1).max(MAX_TOPIC_NODES);

export type TopicMap = { id: string; seed: string; nodes: TopicNode[]; updatedAt: string };

/** Starting a map: the seed's own card and its first branches. */
export const exploreRequestSchema = z.object({ seed: z.string().trim().min(2).max(120) });
export const exploreResultSchema = z.object({ root: topicIdeaSchema, children: aiList(topicIdeaSchema, 3, 8) });
export type ExploreResult = z.infer<typeof exploreResultSchema>;

/** Growing one branch: the path from the seed to the node, and what's already under it. */
export const expandRequestSchema = z.object({
  path: z
    .array(z.string().trim().min(1).max(120))
    .min(1)
    .max(MAX_TOPIC_DEPTH + 1),
  existing: z.array(z.string().trim().max(120)).max(30).default([]),
});
export const expandResultSchema = z.object({ children: aiList(topicIdeaSchema, 1, 8) });
export type ExpandResult = z.infer<typeof expandResultSchema>;

/** The labels from the seed down to a node ("Insurance › Auto insurance › Cheapest car insurance"). */
export function pathTo(nodes: readonly TopicNode[], nodeId: string): TopicNode[] {
  const byId = new Map(nodes.map((node) => [node.id, node]));
  const path: TopicNode[] = [];
  let current = byId.get(nodeId);
  while (current) {
    path.unshift(current);
    current = current.parentId ? byId.get(current.parentId) : undefined;
  }
  return path;
}

export function childrenOf(nodes: readonly TopicNode[], nodeId: string): TopicNode[] {
  return nodes.filter((node) => node.parentId === nodeId);
}
