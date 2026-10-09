'use client';

import { useCallback, useState } from 'react';
import { useToast } from '@/components/ui';
import { useTopicMapMutations } from '@/data/hooks/useTopicMapQueries';
import {
  childrenOf,
  MAX_TOPIC_DEPTH,
  MAX_TOPIC_NODES,
  pathTo,
  type ExpandResult,
  type ExploreResult,
  type TopicIdea,
  type TopicMap,
  type TopicNode,
} from '@/domain/topics/topicMap';
import { apiClient } from '@/lib/http/ApiClient';

type OpenMap = { id: string | null; seed: string; nodes: TopicNode[] };

function toNode(idea: TopicIdea, parent: TopicNode | null): TopicNode {
  return { ...idea, id: crypto.randomUUID(), parentId: parent?.id ?? null, depth: parent ? parent.depth + 1 : 0 };
}

/** A topic map being explored: the tree, which branches are folded, the selected node and AI calls in flight. */
export function useTopicMap(clientId: string) {
  const { showToast } = useToast();
  const { create, saveNodes } = useTopicMapMutations(clientId);
  const [map, setMap] = useState<OpenMap | null>(null);
  const [collapsed, setCollapsed] = useState<ReadonlySet<string>>(new Set());
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [busyNodeId, setBusyNodeId] = useState<string | null>(null);
  const [isExploring, setIsExploring] = useState(false);

  const failed = useCallback((error: unknown, fallback: string) => showToast(error instanceof Error ? error.message : fallback), [showToast]);

  /** Saves the tree: a new map on the first save, then updates. */
  const persist = useCallback(
    async (next: OpenMap): Promise<OpenMap> => {
      if (next.id) {
        saveNodes.mutate({ mapId: next.id, nodes: next.nodes });
        return next;
      }
      const id = await create.mutateAsync({ seed: next.seed, nodes: next.nodes });
      return { ...next, id };
    },
    [create, saveNodes],
  );

  const explore = async (seed: string) => {
    setIsExploring(true);
    try {
      const result = await apiClient.post<ExploreResult>(`/api/clients/${clientId}/topics/explore`, { seed });
      const root = toNode(result.root, null);
      const opened = await persist({ id: null, seed, nodes: [root, ...result.children.map((child) => toNode(child, root))] });
      setMap(opened);
      setCollapsed(new Set());
      setSelectedId(root.id);
    } catch (error) {
      failed(error, 'The AI couldn’t start this map. Please try again.');
    } finally {
      setIsExploring(false);
    }
  };

  const expand = async (nodeId: string) => {
    if (!map) return;
    const node = map.nodes.find((candidate) => candidate.id === nodeId);
    if (!node || node.depth >= MAX_TOPIC_DEPTH) return;
    if (map.nodes.length >= MAX_TOPIC_NODES) return showToast('This map is full. Start a new map from one of its branches.');
    setBusyNodeId(nodeId);
    try {
      const result = await apiClient.post<ExpandResult>(`/api/clients/${clientId}/topics/expand`, {
        path: pathTo(map.nodes, nodeId).map((entry) => entry.keyword),
        existing: childrenOf(map.nodes, nodeId).map((child) => child.label),
      });
      const known = new Set(map.nodes.map((entry) => entry.label.toLowerCase()));
      const added = result.children.filter((idea) => !known.has(idea.label.toLowerCase())).map((idea) => toNode(idea, node));
      const next = await persist({ ...map, nodes: [...map.nodes, ...added].slice(0, MAX_TOPIC_NODES) });
      setMap(next);
      setCollapsed((current) => new Set([...current].filter((id) => id !== nodeId)));
      if (!added.length) showToast('No new branches — everything the AI found is already on the map.');
    } catch (error) {
      failed(error, 'The AI couldn’t expand this branch. Please try again.');
    } finally {
      setBusyNodeId(null);
    }
  };

  const toggleCollapsed = (nodeId: string) =>
    setCollapsed((current) => {
      const next = new Set(current);
      if (next.has(nodeId)) next.delete(nodeId);
      else next.add(nodeId);
      return next;
    });

  const open = (saved: TopicMap) => {
    setMap({ id: saved.id, seed: saved.seed, nodes: saved.nodes });
    setCollapsed(new Set());
    setSelectedId(saved.nodes.find((node) => node.parentId === null)?.id ?? null);
  };

  const close = () => {
    setMap(null);
    setSelectedId(null);
  };

  return { map, collapsed, selectedId, setSelectedId, busyNodeId, isExploring, explore, expand, toggleCollapsed, open, close };
}

export type TopicMapState = ReturnType<typeof useTopicMap>;
