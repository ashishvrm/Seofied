'use client';

import { Card, CardHeader, EmptyState, Switch, Text } from '@/components/ui';
import { useSetting } from '@/data/hooks/useSettingQueries';
import { useNotificationsQuery } from '@/data/hooks/useShellQueries';
import { notificationPreferencesSetting } from '@/domain/settings/workspacePreferences';
import { useWorkspace } from '../../workspace/WorkspaceProvider';
import styles from './SettingsTabs.module.scss';

/** Which sources may put notifications in your bell. Muting only affects you. */
export function NotificationsTab() {
  const { session } = useWorkspace();
  const preferences = useSetting(notificationPreferencesSetting, session.user.userId);
  const notifications = useNotificationsQuery(session.membership.workspaceId, session.user.userId).data ?? [];
  const { mutedSources } = preferences.value;
  const sources = [...new Set([...notifications.map((notification) => notification.sourceLabel), ...mutedSources])].sort();

  const setMuted = (source: string, isMuted: boolean) =>
    preferences.save({ mutedSources: isMuted ? [...mutedSources, source] : mutedSources.filter((muted) => muted !== source) });

  return (
    <Card>
      <CardHeader title="Notifications" description="Choose what can appear in your bell. Your team’s settings aren’t affected." />
      {sources.length ? (
        <ul className={styles.list}>
          {sources.map((source) => {
            const count = notifications.filter((notification) => notification.sourceLabel === source).length;
            return (
              <li key={source} className={styles.row}>
                <span className={styles.rowText}>
                  <span className={styles.rowTitle}>{source}</span>
                  <Text variant="meta">{count ? `${count} recent` : 'Nothing recent'}</Text>
                </span>
                <Switch checked={!mutedSources.includes(source)} onChange={(isOn) => setMuted(source, !isOn)} ariaLabel={`Notifications from ${source}`} />
              </li>
            );
          })}
        </ul>
      ) : (
        <EmptyState message="No notifications yet. Sources appear here once they’ve sent you something." />
      )}
    </Card>
  );
}
