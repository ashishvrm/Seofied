'use client';

import { useState } from 'react';
import { QueryBoundary } from '@/components/data/QueryBoundary';
import { Accent, CardRow, FilterChips, Page, ScreenHero, Stack, useToast } from '@/components/ui';
import { useAlertMutations, useAlertsQuery } from '@/data/hooks/useAlertQueries';
import { matchesFilter, SNOOZE_DAYS, type Alert, type AlertFilter } from '@/domain/alerts/alert';
import { useActiveClient } from '../workspace/ActiveClientProvider';
import { useWorkspace } from '../workspace/WorkspaceProvider';
import { AlertCard } from './components/AlertCard';
import { AlertRulesCard } from './components/AlertRulesCard';
import styles from './AlertsScreen.module.scss';

const FILTERS: readonly { value: AlertFilter; label: string }[] = [
  { value: 'open', label: 'Open' },
  { value: 'resolved', label: 'Resolved' },
  { value: 'all', label: 'All' },
];

/** What needs attention, with the likely cause and a link to the fix, plus the rules that raise alerts. */
export function AlertsScreen() {
  const client = useActiveClient();
  const { permissions } = useWorkspace();
  const alertsQuery = useAlertsQuery(client.id);
  const { setResolved, snooze } = useAlertMutations(client.id);
  const { showToast } = useToast();
  const [filter, setFilter] = useState<AlertFilter>('open');

  const toggleResolved = (alert: Alert) => {
    const resolving = alert.resolvedAt === null;
    setResolved.mutate({ alertId: alert.id, isResolved: resolving });
    if (resolving) showToast('Resolved. Seofied will reopen it if it gets worse.');
  };

  const snoozeAlert = (alert: Alert) => {
    snooze.mutate(alert.id);
    showToast(`Snoozed for ${SNOOZE_DAYS} days.`);
  };

  const openCount = (alertsQuery.data ?? []).filter((alert) => matchesFilter(alert, 'open')).length;

  return (
    <Page>
      <ScreenHero
        eyebrow="Alerts"
        context={alertsQuery.data ? `${openCount} open` : undefined}
        title={
          <>
            Only what’s <Accent>worth</Accent> your attention.
          </>
        }
        description="Each alert comes with a likely cause and a link to the fix. Resolve it and Seofied keeps watching."
      />
      <CardRow align="start">
        <Stack gap="lg" className={styles.alerts}>
          <FilterChips options={FILTERS} value={filter} onChange={setFilter} label="Show alerts" />
          <QueryBoundary
            query={alertsQuery}
            isEmpty={(alerts) => !alerts.some((alert) => matchesFilter(alert, filter))}
            emptyMessage={filter === 'open' ? 'Nothing needs your attention right now.' : 'No alerts here.'}
          >
            {(alerts) =>
              alerts
                .filter((alert) => matchesFilter(alert, filter))
                .map((alert) => (
                  <AlertCard
                    key={alert.id}
                    alert={alert}
                    clientId={client.id}
                    canEdit={permissions.canEditClientData}
                    onToggleResolved={toggleResolved}
                    onSnooze={snoozeAlert}
                  />
                ))
            }
          </QueryBoundary>
        </Stack>
        <AlertRulesCard clientId={client.id} canEdit={permissions.canEditClientData} />
      </CardRow>
    </Page>
  );
}
