'use client';

import { useState } from 'react';
import { Badge, Button, ButtonLink, Modal } from '@/components/ui';
import { DASHBOARD_WIDGETS, type DashboardLayout, type DashboardWidgetDefinition, type DashboardWidgetType } from '@/domain/dashboard/dashboardWidgets';
import type { Funnel } from '@/domain/funnels/funnel';
import { routes } from '@/domain/navigation/routes';
import { REPORT_WIDGET_GROUPS } from '@/domain/reports/reportWidgets';
import { useActiveClient } from '../../workspace/ActiveClientProvider';
import styles from './DashboardWidgets.module.scss';

type AddWidgetDialogProps = {
  isOpen: boolean;
  layout: DashboardLayout;
  funnels: readonly Funnel[];
  onAdd: (type: DashboardWidgetType, funnelId?: string) => void;
  onClose: () => void;
};

/** Picks a widget for the dashboard; a funnel widget asks which saved funnel to show. */
export function AddWidgetDialog({ isOpen, layout, funnels, onAdd, onClose }: AddWidgetDialogProps) {
  const [isPickingFunnel, setIsPickingFunnel] = useState(false);
  const close = () => {
    setIsPickingFunnel(false);
    onClose();
  };
  const add = (type: DashboardWidgetType, funnelId?: string) => {
    onAdd(type, funnelId);
    close();
  };
  return (
    <Modal isOpen={isOpen} onClose={close} label="Add a widget" width="lg">
      <div className={styles.dialog}>
        {isPickingFunnel ? (
          <FunnelPicker funnels={funnels} layout={layout} onPick={(funnelId) => add('funnel', funnelId)} onBack={() => setIsPickingFunnel(false)} />
        ) : (
          <WidgetPicker layout={layout} onPick={(definition) => (definition.needsFunnel ? setIsPickingFunnel(true) : add(definition.type))} />
        )}
        <div className={styles.dialogActions}>
          <Button onClick={close}>Close</Button>
        </div>
      </div>
    </Modal>
  );
}

function WidgetPicker({ layout, onPick }: { layout: DashboardLayout; onPick: (definition: DashboardWidgetDefinition) => void }) {
  return (
    <>
      <header className={styles.dialogHeading}>
        <h2 className={styles.dialogTitle}>Add a widget</h2>
        <p className={styles.dialogDescription}>Everyone on this client sees the same dashboard. Widgets use the dashboard’s date range.</p>
      </header>
      {REPORT_WIDGET_GROUPS.map((group) => {
        const widgets = DASHBOARD_WIDGETS.filter((definition) => definition.group === group);
        if (!widgets.length) return null;
        return (
          <section key={group} className={styles.group} aria-label={group}>
            <h3 className={styles.groupTitle}>{group}</h3>
            <ul className={styles.options}>
              {widgets.map((definition) => {
                const isAdded = !definition.needsFunnel && layout.includes(definition.type);
                return (
                  <li key={definition.type}>
                    <button type="button" className={styles.option} onClick={() => onPick(definition)} disabled={isAdded}>
                      <span className={styles.optionTitle}>
                        {definition.label}
                        {isAdded ? <Badge color="chart-4">On the dashboard</Badge> : null}
                        {definition.needsFunnel ? <span className={styles.optionArrow}>Choose a funnel →</span> : null}
                      </span>
                      <span className={styles.optionDescription}>{definition.description}</span>
                    </button>
                  </li>
                );
              })}
            </ul>
          </section>
        );
      })}
    </>
  );
}

type FunnelPickerProps = { funnels: readonly Funnel[]; layout: DashboardLayout; onPick: (funnelId: string) => void; onBack: () => void };

function FunnelPicker({ funnels, layout, onPick, onBack }: FunnelPickerProps) {
  const client = useActiveClient();
  const metricFunnels = funnels.filter((funnel) => funnel.kind === 'metrics');
  const funnelsHref = routes.clientScreen(client, 'reports', { tab: 'funnels' });
  return (
    <>
      <header className={styles.dialogHeading}>
        <Button size="sm" variant="ghost" onClick={onBack}>
          ← All widgets
        </Button>
        <h2 className={styles.dialogTitle}>Which funnel?</h2>
        <p className={styles.dialogDescription}>Each funnel is its own widget, so you can add several.</p>
      </header>
      {metricFunnels.length ? (
        <ul className={styles.options}>
          {metricFunnels.map((funnel) => {
            const isAdded = layout.includes('funnel', funnel.id);
            return (
              <li key={funnel.id}>
                <button type="button" className={styles.option} onClick={() => onPick(funnel.id)} disabled={isAdded}>
                  <span className={styles.optionTitle}>
                    {funnel.name}
                    {isAdded ? <Badge color="chart-4">On the dashboard</Badge> : null}
                    {funnel.createdBySuggestion ? <Badge color="chart-6">Suggested by AI</Badge> : null}
                  </span>
                  <span className={styles.optionDescription}>{funnel.stages.map((stage) => stage.name).join(' → ')}</span>
                </button>
              </li>
            );
          })}
        </ul>
      ) : (
        <p className={styles.noFunnels}>This client has no funnels yet. Build one from a template, or let the AI suggest some, on Reports → Funnels.</p>
      )}
      <ButtonLink size="sm" variant={metricFunnels.length ? 'ghost' : 'secondary'} href={funnelsHref}>
        {metricFunnels.length ? 'Build another funnel in Reports →' : 'Create a funnel in Reports →'}
      </ButtonLink>
    </>
  );
}
