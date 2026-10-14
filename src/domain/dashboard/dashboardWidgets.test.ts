import { describe, expect, it } from 'vitest';
import {
  DASHBOARD_WIDGETS,
  DashboardLayout,
  DEFAULT_DASHBOARD_LAYOUT,
  dashboardLayoutSetting,
  dashboardWidgetDefinition,
  MAX_DASHBOARD_WIDGETS,
  type DashboardWidget,
} from './dashboardWidgets';

const sequentialIds = () => {
  let next = 0;
  return () => `id-${++next}`;
};

const resizable = DASHBOARD_WIDGETS.find((definition) => definition.sizes.length > 1 && !definition.needsFunnel)!;
const fixedSize = DASHBOARD_WIDGETS.find((definition) => definition.sizes.length === 1);
const funnel = DASHBOARD_WIDGETS.find((definition) => definition.needsFunnel)!;

describe('widget catalogue', () => {
  it('gives every widget a default size it allows', () => {
    for (const definition of DASHBOARD_WIDGETS) expect(definition.sizes).toContain(definition.defaultSize);
  });

  it('has unique types', () => {
    expect(new Set(DASHBOARD_WIDGETS.map((definition) => definition.type)).size).toBe(DASHBOARD_WIDGETS.length);
  });

  it('ships a default layout that its own setting schema accepts', () => {
    expect(dashboardLayoutSetting.schema.safeParse(DEFAULT_DASHBOARD_LAYOUT).success).toBe(true);
  });
});

describe('DashboardLayout', () => {
  const empty = () => new DashboardLayout([], sequentialIds());

  it('adds a widget at its default size with a new id', () => {
    const layout = empty().add(resizable.type);
    expect(layout.widgets).toEqual([{ id: 'id-1', type: resizable.type, size: resizable.defaultSize }]);
  });

  it('does not add the same widget twice', () => {
    const layout = empty().add(resizable.type).add(resizable.type);
    expect(layout.widgets).toHaveLength(1);
    expect(layout.includes(resizable.type)).toBe(true);
  });

  it('allows one funnel widget per funnel', () => {
    const layout = empty().add(funnel.type, 'f1').add(funnel.type, 'f2').add(funnel.type, 'f1');
    expect(layout.widgets.map((widget) => widget.funnelId)).toEqual(['f1', 'f2']);
    expect(layout.includes(funnel.type, 'f2')).toBe(true);
    expect(layout.includes(funnel.type, 'f3')).toBe(false);
  });

  it('stops adding when full', () => {
    const widgets: DashboardWidget[] = Array.from({ length: MAX_DASHBOARD_WIDGETS }, (_, index) => ({
      id: `w${index}`,
      type: funnel.type,
      size: funnel.defaultSize,
      funnelId: `f${index}`,
    }));
    const layout = new DashboardLayout(widgets, sequentialIds());
    expect(layout.isFull).toBe(true);
    expect(layout.add(resizable.type)).toBe(layout);
  });

  it('moves widgets within bounds only', () => {
    const layout = empty().add(funnel.type, 'a').add(funnel.type, 'b').add(funnel.type, 'c');
    expect(layout.move('id-3', -1).widgets.map((widget) => widget.id)).toEqual(['id-1', 'id-3', 'id-2']);
    expect(layout.move('id-1', -1)).toBe(layout);
    expect(layout.move('id-3', 1)).toBe(layout);
    expect(layout.move('missing', 1)).toBe(layout);
  });

  it('removes by id', () => {
    const layout = empty().add(funnel.type, 'a').add(funnel.type, 'b');
    expect(layout.remove('id-1').widgets.map((widget) => widget.id)).toEqual(['id-2']);
  });

  it('resizes only to sizes the widget allows', () => {
    const layout = empty().add(resizable.type);
    const other = resizable.sizes.find((size) => size !== resizable.defaultSize)!;
    expect(layout.resize('id-1', other).widgets[0].size).toBe(other);
    if (fixedSize) {
      const fixed = empty().add(fixedSize.type);
      const disallowed = fixedSize.defaultSize === 'full' ? 'half' : 'full';
      expect(fixed.resize('id-1', disallowed).widgets[0].size).toBe(fixedSize.defaultSize);
    }
  });

  it('never mutates the previous layout', () => {
    const first = empty().add(funnel.type, 'a');
    const second = first.add(funnel.type, 'b');
    expect(first.widgets).toHaveLength(1);
    expect(second.toValue().widgets).toHaveLength(2);
  });

  it('looks up definitions by type', () => {
    expect(dashboardWidgetDefinition(resizable.type)).toBe(resizable);
  });
});
