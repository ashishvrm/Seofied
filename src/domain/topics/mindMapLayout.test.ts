import { describe, expect, it } from 'vitest';
import { layoutMindMap, MIND_MAP_COLUMN_WIDTH, MIND_MAP_ROW_HEIGHT } from './mindMapLayout';
import type { TopicNode } from './topicMap';

const node = (id: string, parentId: string | null, depth: number): TopicNode => ({ id, parentId, depth, label: id }) as unknown as TopicNode;

const tree = [node('root', null, 0), node('a', 'root', 1), node('a1', 'a', 2), node('a2', 'a', 2), node('b', 'root', 1)];
const at = (layout: ReturnType<typeof layoutMindMap>, id: string) => layout.nodes.find((entry) => entry.node.id === id)!;

describe('layoutMindMap', () => {
  it('is empty without a root', () => {
    expect(layoutMindMap([node('orphan', 'missing', 1)], new Set())).toEqual({ nodes: [], edges: [], width: 0, height: 0 });
  });

  it('gives each leaf a row and centres parents on their children', () => {
    const layout = layoutMindMap(tree, new Set());
    expect(at(layout, 'a1').y).toBe(0);
    expect(at(layout, 'a2').y).toBe(MIND_MAP_ROW_HEIGHT);
    expect(at(layout, 'b').y).toBe(2 * MIND_MAP_ROW_HEIGHT);
    expect(at(layout, 'a').y).toBe(MIND_MAP_ROW_HEIGHT / 2);
    expect(at(layout, 'root').y).toBe((MIND_MAP_ROW_HEIGHT / 2 + 2 * MIND_MAP_ROW_HEIGHT) / 2);
    expect(at(layout, 'a1').x).toBe(2 * MIND_MAP_COLUMN_WIDTH);
    expect(layout).toMatchObject({ width: 3 * MIND_MAP_COLUMN_WIDTH, height: 3 * MIND_MAP_ROW_HEIGHT });
    expect(layout.edges.map((edge) => edge.id)).toEqual(['a-a1', 'a-a2', 'root-a', 'root-b']);
  });

  it('hides the descendants of collapsed branches', () => {
    const layout = layoutMindMap(tree, new Set(['a']));
    expect(layout.nodes.map((entry) => entry.node.id).sort()).toEqual(['a', 'b', 'root']);
    expect(at(layout, 'a')).toMatchObject({ hasChildren: true, isCollapsed: true });
    expect(layout.height).toBe(2 * MIND_MAP_ROW_HEIGHT);
  });

  it('lays out a lone root', () => {
    expect(layoutMindMap([node('root', null, 0)], new Set())).toMatchObject({ width: MIND_MAP_COLUMN_WIDTH, height: MIND_MAP_ROW_HEIGHT });
  });
});
