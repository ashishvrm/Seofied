'use client';

import { useEffect, useMemo, useRef, useState, type PointerEvent } from 'react';
import { FUNNEL_STAGE_LABELS } from '@/domain/funnels/funnelMetrics';
import { layoutMindMap, MIND_MAP_ROW_HEIGHT, type PlacedNode } from '@/domain/topics/mindMapLayout';
import { childrenOf, MAX_TOPIC_DEPTH, type TopicNode } from '@/domain/topics/topicMap';
import { classNames } from '@/lib/ui/classNames';
import { cssVariables } from '@/lib/ui/cssVariables';
import styles from './TopicMindMap.module.scss';

const NODE_WIDTH = 220;
const PADDING = 32;
const MIN_ZOOM = 0.35;
const MAX_ZOOM = 1.6;
const ZOOM_STEP = 0.15;

type View = { x: number; y: number; zoom: number };

type TopicMindMapProps = {
  nodes: readonly TopicNode[];
  collapsed: ReadonlySet<string>;
  selectedId: string | null;
  busyNodeId: string | null;
  canExpand: boolean;
  onSelect: (nodeId: string) => void;
  onExpand: (nodeId: string) => void;
  onToggleCollapsed: (nodeId: string) => void;
};

/**
 * The topic tree drawn left to right. Drag the background to pan, use the buttons (or ctrl/⌘ +
 * scroll) to zoom; nodes glide to their new places as branches open and close.
 */
export function TopicMindMap({ nodes, collapsed, selectedId, busyNodeId, canExpand, onSelect, onExpand, onToggleCollapsed }: TopicMindMapProps) {
  const layout = useMemo(() => layoutMindMap(nodes, collapsed), [nodes, collapsed]);
  const viewportRef = useRef<HTMLDivElement>(null);
  const [view, setView] = useState<View>({ x: PADDING, y: PADDING, zoom: 1 });
  const drag = useRef<{ startX: number; startY: number; origin: View } | null>(null);
  const rootId = nodes.find((node) => node.parentId === null)?.id;

  const fit = () => {
    const viewport = viewportRef.current;
    if (!viewport) return;
    const zoom = clamp(
      Math.min((viewport.clientWidth - PADDING * 2) / (layout.width + NODE_WIDTH), (viewport.clientHeight - PADDING * 2) / layout.height),
      MIN_ZOOM,
      1,
    );
    setView({ x: PADDING, y: Math.max(PADDING, (viewport.clientHeight - layout.height * zoom) / 2), zoom });
  };

  // Fit whenever a different map opens (not on every expand, so the view stays where the person is working).
  const latestFit = useRef(fit);
  useEffect(() => {
    latestFit.current = fit;
  });
  useEffect(() => latestFit.current(), [rootId]);

  useEffect(() => {
    const viewport = viewportRef.current;
    if (!viewport) return;
    const onWheel = (event: WheelEvent) => {
      if (!event.ctrlKey && !event.metaKey) return;
      event.preventDefault();
      setView((current) => ({ ...current, zoom: clamp(current.zoom - Math.sign(event.deltaY) * ZOOM_STEP, MIN_ZOOM, MAX_ZOOM) }));
    };
    viewport.addEventListener('wheel', onWheel, { passive: false });
    return () => viewport.removeEventListener('wheel', onWheel);
  }, []);

  const startPan = (event: PointerEvent<HTMLDivElement>) => {
    if ((event.target as HTMLElement).closest('button')) return;
    drag.current = { startX: event.clientX, startY: event.clientY, origin: view };
    event.currentTarget.setPointerCapture(event.pointerId);
  };
  const pan = (event: PointerEvent<HTMLDivElement>) => {
    const start = drag.current;
    if (start) setView({ ...start.origin, x: start.origin.x + event.clientX - start.startX, y: start.origin.y + event.clientY - start.startY });
  };
  const endPan = () => {
    drag.current = null;
  };

  const halfRow = MIND_MAP_ROW_HEIGHT / 2;
  return (
    <div className={styles.frame}>
      <div className={styles.controls} role="toolbar" aria-label="Map view">
        <button
          type="button"
          className={styles.control}
          onClick={() => setView((current) => ({ ...current, zoom: clamp(current.zoom + ZOOM_STEP, MIN_ZOOM, MAX_ZOOM) }))}
          aria-label="Zoom in"
        >
          +
        </button>
        <button
          type="button"
          className={styles.control}
          onClick={() => setView((current) => ({ ...current, zoom: clamp(current.zoom - ZOOM_STEP, MIN_ZOOM, MAX_ZOOM) }))}
          aria-label="Zoom out"
        >
          −
        </button>
        <button type="button" className={styles.control} onClick={fit}>
          Fit
        </button>
      </div>
      <div ref={viewportRef} className={styles.viewport} onPointerDown={startPan} onPointerMove={pan} onPointerUp={endPan} onPointerCancel={endPan}>
        <div className={styles.canvas} style={cssVariables({ '--pan-x': `${view.x}px`, '--pan-y': `${view.y}px`, '--zoom': view.zoom })}>
          <svg className={styles.edges} width={layout.width + NODE_WIDTH} height={layout.height} aria-hidden="true">
            {layout.edges.map((edge) => {
              const fromX = edge.from.x + NODE_WIDTH;
              const fromY = edge.from.y + halfRow;
              const toY = edge.to.y + halfRow;
              const middle = (fromX + edge.to.x) / 2;
              return <path key={edge.id} className={styles.edge} d={`M ${fromX} ${fromY} C ${middle} ${fromY}, ${middle} ${toY}, ${edge.to.x} ${toY}`} />;
            })}
          </svg>
          <ul className={styles.nodes} aria-label="Topic map">
            {layout.nodes.map((placed) => (
              <MapNode
                key={placed.node.id}
                placed={placed}
                childCount={childrenOf(nodes, placed.node.id).length}
                isSelected={placed.node.id === selectedId}
                isBusy={placed.node.id === busyNodeId}
                canExpand={canExpand && placed.node.depth < MAX_TOPIC_DEPTH}
                onSelect={onSelect}
                onExpand={onExpand}
                onToggleCollapsed={onToggleCollapsed}
              />
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}

type MapNodeProps = {
  placed: PlacedNode;
  childCount: number;
  isSelected: boolean;
  isBusy: boolean;
  canExpand: boolean;
  onSelect: (nodeId: string) => void;
  onExpand: (nodeId: string) => void;
  onToggleCollapsed: (nodeId: string) => void;
};

function MapNode({ placed, childCount, isSelected, isBusy, canExpand, onSelect, onExpand, onToggleCollapsed }: MapNodeProps) {
  const { node, x, y, hasChildren, isCollapsed } = placed;
  const stage = FUNNEL_STAGE_LABELS[node.stage];
  return (
    <li
      className={classNames(styles.node, styles[node.stage], node.depth === 0 && styles.root, isSelected && styles.selected)}
      style={cssVariables({ '--node-x': `${x}px`, '--node-y': `${y}px` })}
    >
      <button type="button" className={styles.nodeBody} onClick={() => onSelect(node.id)} aria-pressed={isSelected}>
        <span className={styles.nodeLabel}>{node.label}</span>
        <span className={styles.nodeMeta}>
          <span className={styles.stageDot} aria-hidden="true" />
          {stage.short} · level {node.depth + 1}
        </span>
      </button>
      {hasChildren ? (
        <button
          type="button"
          className={styles.toggle}
          onClick={() => onToggleCollapsed(node.id)}
          aria-label={isCollapsed ? `Show ${childCount} branches under ${node.label}` : `Hide the branches under ${node.label}`}
        >
          {isCollapsed ? childCount : '−'}
        </button>
      ) : canExpand ? (
        <button
          type="button"
          className={classNames(styles.toggle, styles.expand)}
          onClick={() => onExpand(node.id)}
          disabled={isBusy}
          aria-label={`Expand ${node.label} with AI`}
        >
          {isBusy ? <span className={styles.spinner} aria-hidden="true" /> : '+'}
        </button>
      ) : null}
    </li>
  );
}

function clamp(value: number, minimum: number, maximum: number): number {
  return Math.min(maximum, Math.max(minimum, value));
}
