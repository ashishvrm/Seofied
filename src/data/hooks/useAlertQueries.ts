'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { SNOOZE_DAYS, type Alert, type AlertRule } from '@/domain/alerts/alert';
import { useRepositories } from '../DataProvider';
import { queryKeys } from '../queryKeys';
import { useOptimisticListMutation } from './useOptimisticListMutation';

const alertsKey = (clientId: string) => [...queryKeys.client(clientId), 'alerts'] as const;
const rulesKey = (clientId: string) => [...queryKeys.client(clientId), 'alertRules'] as const;
const DAY_IN_MS = 24 * 60 * 60 * 1000;

export function useAlertsQuery(clientId: string) {
  const repositories = useRepositories();
  return useQuery({ queryKey: alertsKey(clientId), queryFn: () => repositories.alerts.listAlerts(clientId) });
}

export function useAlertRulesQuery(clientId: string) {
  const repositories = useRepositories();
  return useQuery({ queryKey: rulesKey(clientId), queryFn: () => repositories.alerts.listRules(clientId) });
}

/** Resolving, reopening and snoozing alerts. */
export function useAlertMutations(clientId: string) {
  const repositories = useRepositories();
  const counts = [queryKeys.clientWorkload(clientId)];
  return {
    setResolved: useOptimisticListMutation<Alert, { alertId: string; isResolved: boolean }>({
      queryKey: alertsKey(clientId),
      mutationKey: ['alerts', 'setResolved'],
      mutationFn: ({ alertId, isResolved }) => repositories.alerts.setResolved(alertId, isResolved),
      applyOptimistically: (alerts, { alertId, isResolved }) =>
        alerts.map((alert) => (alert.id === alertId ? { ...alert, resolvedAt: isResolved ? new Date().toISOString() : null } : alert)),
      alsoInvalidate: counts,
    }),
    snooze: useOptimisticListMutation<Alert, string, string>({
      queryKey: alertsKey(clientId),
      mutationKey: ['alerts', 'snooze'],
      mutationFn: (alertId) => repositories.alerts.snooze(alertId),
      applyOptimistically: (alerts, alertId) =>
        alerts.map((alert) => (alert.id === alertId ? { ...alert, snoozedUntil: new Date(Date.now() + SNOOZE_DAYS * DAY_IN_MS).toISOString() } : alert)),
      alsoInvalidate: counts,
    }),
  };
}

/** Adding, switching on/off and removing alert rules. */
export function useAlertRuleMutations(clientId: string) {
  const repositories = useRepositories();
  const queryClient = useQueryClient();
  const key = rulesKey(clientId);
  return {
    create: useMutation({
      mutationKey: ['alertRules', 'create'],
      mutationFn: (rule: Omit<AlertRule, 'id'>) => repositories.alerts.createRule(clientId, rule, queryClient.getQueryData<AlertRule[]>(key)?.length ?? 0),
      onSuccess: (created) => queryClient.setQueryData<AlertRule[]>(key, (rules) => [...(rules ?? []), created]),
    }),
    setEnabled: useOptimisticListMutation<AlertRule, { ruleId: string; enabled: boolean }>({
      queryKey: key,
      mutationKey: ['alertRules', 'setEnabled'],
      mutationFn: ({ ruleId, enabled }) => repositories.alerts.setRuleEnabled(ruleId, enabled),
      applyOptimistically: (rules, { ruleId, enabled }) => rules.map((rule) => (rule.id === ruleId ? { ...rule, enabled } : rule)),
    }),
    remove: useOptimisticListMutation<AlertRule, string>({
      queryKey: key,
      mutationKey: ['alertRules', 'remove'],
      mutationFn: (ruleId) => repositories.alerts.removeRule(ruleId),
      applyOptimistically: (rules, ruleId) => rules.filter((rule) => rule.id !== ruleId),
    }),
  };
}
