'use client';

import { Button } from '@/components/ui';
import { dashboardWidgetDefinition, type DashboardLayout, type DashboardWidget } from '@/domain/dashboard/dashboardWidgets';
import type { Funnel } from '@/domain/funnels/funnel';
import { classNames } from '@/lib/ui/classNames';
import { DashboardWidgetContent, type DashboardData } from './DashboardWidgetContent';
import styles from './DashboardWidgets.module.scss';

type DashboardWidgetGridProps = {
  layout: DashboardLayout;
  data: DashboardData;
  /** Editors arrange widgets while customizing. */
  isEditing: boolean;
  /** Editors get the + card; null for people who can only view. */
  onAdd: (() => void) | null;
  onChange: (layout: DashboardLayout) => void;
};

/** The client's dashboard: widgets in a two-column grid, each half or full width, with the + card at the end. */
export function DashboardWidgetGrid({ layout, data, isEditing, onAdd, onChange }: DashboardWidgetGridProps) {
  const last = layout.widgets.length - 1;
  return (
    <ol className={styles.grid} aria-label="Dashboard widgets">
      {layout.widgets.map((widget, index) => (
        <li key={widget.id} className={classNames(styles.widget, widget.size === 'full' && styles.full, isEditing && styles.editing)}>
          {isEditing ? (
            <WidgetToolbar
              widget={widget}
              title={widgetTitle(widget, data.funnels)}
              isFirst={index === 0}
              isLast={index === last}
              onMove={(offset) => onChange(layout.move(widget.id, offset))}
              onResize={() => onChange(layout.resize(widget.id, widget.size === 'full' ? 'half' : 'full'))}
              onRemove={() => onChange(layout.remove(widget.id))}
            />
          ) : null}
          <DashboardWidgetContent widget={widget} data={data} />
        </li>
      ))}
      {onAdd && !layout.isFull ? (
        <li className={classNames(styles.widget, !layout.widgets.length && styles.full)}>
          <button type="button" className={styles.addCard} onClick={onAdd}>
            <span className={styles.addIcon} aria-hidden="true">
              +
            </span>
            <span className={styles.addTitle}>Add a widget</span>
            <span className={styles.addHint}>Funnels, rankings, site health, reviews and more — shared with everyone on this client.</span>
          </button>
        </li>
      ) : null}
    </ol>
  );
}

type WidgetToolbarProps = {
  widget: DashboardWidget;
  title: string;
  isFirst: boolean;
  isLast: boolean;
  onMove: (offset: -1 | 1) => void;
  onResize: () => void;
  onRemove: () => void;
};

function WidgetToolbar({ widget, title, isFirst, isLast, onMove, onResize, onRemove }: WidgetToolbarProps) {
  const canResize = dashboardWidgetDefinition(widget.type).sizes.length > 1;
  return (
    <div className={styles.toolbar} role="toolbar" aria-label={`Arrange ${title}`}>
      <span className={styles.toolbarTitle}>{title}</span>
      <span className={styles.toolbarActions}>
        <Button size="sm" variant="ghost" onClick={() => onMove(-1)} disabled={isFirst} aria-label={`Move ${title} earlier`}>
          ↑
        </Button>
        <Button size="sm" variant="ghost" onClick={() => onMove(1)} disabled={isLast} aria-label={`Move ${title} later`}>
          ↓
        </Button>
        {canResize ? (
          <Button size="sm" variant="ghost" onClick={onResize}>
            {widget.size === 'full' ? 'Half width' : 'Full width'}
          </Button>
        ) : null}
        <Button size="sm" variant="ghost" onClick={onRemove} aria-label={`Remove ${title}`}>
          Remove
        </Button>
      </span>
    </div>
  );
}

/** "Funnel · Website journey" for funnel widgets; the widget's label otherwise. */
export function widgetTitle(widget: DashboardWidget, funnels: readonly Funnel[]): string {
  const label = dashboardWidgetDefinition(widget.type).label;
  if (widget.type !== 'funnel') return label;
  const funnel = funnels.find((candidate) => candidate.id === widget.funnelId);
  return funnel ? `${label} · ${funnel.name}` : label;
}
