import type { TopicNode } from './topicMap';

export const MIND_MAP_COLUMN_WIDTH = 270;
export const MIND_MAP_ROW_HEIGHT = 64;

export type PlacedNode = { node: TopicNode; x: number; y: number; hasChildren: boolean; isCollapsed: boolean };
export type MindMapEdge = { id: string; from: { x: number; y: number }; to: { x: number; y: number } };
export type MindMapLayout = { nodes: PlacedNode[]; edges: MindMapEdge[]; width: number; height: number };

/**
 * A left-to-right tidy tree: each visible leaf gets its own row, each parent sits level with the
 * middle of its children, and each level is one column to the right. Collapsed branches hide
 * their descendants.
 */
export function layoutMindMap(nodes: readonly TopicNode[], collapsed: ReadonlySet<string>): MindMapLayout {
  const children = new Map<string, TopicNode[]>();
  for (const node of nodes) if (node.parentId) children.set(node.parentId, [...(children.get(node.parentId) ?? []), node]);
  const root = nodes.find((node) => node.parentId === null);
  if (!root) return { nodes: [], edges: [], width: 0, height: 0 };

  const placed: PlacedNode[] = [];
  const edges: MindMapEdge[] = [];
  let nextRow = 0;

  const place = (node: TopicNode): number => {
    const kids = children.get(node.id) ?? [];
    const isCollapsed = collapsed.has(node.id);
    const visibleKids = isCollapsed ? [] : kids;
    const x = node.depth * MIND_MAP_COLUMN_WIDTH;
    let y: number;
    if (!visibleKids.length) {
      y = nextRow * MIND_MAP_ROW_HEIGHT;
      nextRow += 1;
    } else {
      const childYs = visibleKids.map(place);
      y = (childYs[0] + childYs[childYs.length - 1]) / 2;
      for (const [index, kid] of visibleKids.entries())
        edges.push({ id: `${node.id}-${kid.id}`, from: { x, y }, to: { x: kid.depth * MIND_MAP_COLUMN_WIDTH, y: childYs[index] } });
    }
    placed.push({ node, x, y, hasChildren: kids.length > 0, isCollapsed });
    return y;
  };
  place(root);

  const deepest = Math.max(...placed.map((entry) => entry.node.depth));
  return { nodes: placed, edges, width: (deepest + 1) * MIND_MAP_COLUMN_WIDTH, height: Math.max(nextRow, 1) * MIND_MAP_ROW_HEIGHT };
}
