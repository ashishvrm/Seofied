'use client';

import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { Popover, StatusDot } from '@/components/ui';
import { useSetting } from '@/data/hooks/useSettingQueries';
import { useMarkNotificationsRead, useNotificationsQuery } from '@/data/hooks/useShellQueries';
import { notificationPreferencesSetting } from '@/domain/settings/workspacePreferences';
import { routes } from '@/domain/navigation/routes';
import type { WorkspaceNotification } from '@/domain/notifications/notification';
import { formatRelativeTime } from '@/lib/format/formatters';
import { classNames } from '@/lib/ui/classNames';
import { useWorkspace } from '../../workspace/WorkspaceProvider';
import styles from './NotificationsMenu.module.scss';

/** The bell in the top bar: unread count and a list of recent workspace events. */
export function NotificationsMenu() {
  const router = useRouter();
  const { session, clients } = useWorkspace();
  const { workspaceId } = session.membership;
  const { mutedSources } = useSetting(notificationPreferencesSetting, session.user.userId).value;
  const notifications = (useNotificationsQuery(workspaceId, session.user.userId).data ?? []).filter(
    (notification) => !mutedSources.includes(notification.sourceLabel),
  );
  const markRead = useMarkNotificationsRead(workspaceId, session.user.userId);
  const [isOpen, setIsOpen] = useState(false);
  const unread = notifications.filter((notification) => !notification.isRead);

  const open = (notification: WorkspaceNotification) => {
    setIsOpen(false);
    if (!notification.isRead) markRead.mutate([notification.id]);
    router.push(
      routes.screen(
        notification.targetScreen,
        clients.find((client) => client.id === notification.clientId),
      ),
    );
  };

  return (
    <div className={styles.wrapper}>
      <button
        type="button"
        className={styles.bell}
        onClick={() => setIsOpen(!isOpen)}
        aria-label={`Notifications${unread.length ? `, ${unread.length} unread` : ''}`}
      >
        <svg
          viewBox="0 0 24 24"
          width="17"
          height="17"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.7"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9" />
          <path d="M10.3 21a1.94 1.94 0 0 0 3.4 0" />
        </svg>
        {unread.length ? <span className={styles.unread}>{unread.length}</span> : null}
      </button>

      <Popover isOpen={isOpen} onClose={() => setIsOpen(false)} label="Notifications" align="end">
        <div className={styles.header}>
          <span className={styles.title}>Notifications</span>
          <button
            type="button"
            className={styles.markAll}
            onClick={() => markRead.mutate(unread.map((notification) => notification.id))}
            disabled={!unread.length}
          >
            Mark all read
          </button>
        </div>
        {notifications.length === 0 ? <p className={styles.empty}>You’re all caught up.</p> : null}
        {notifications.map((notification) => (
          <button
            key={notification.id}
            type="button"
            className={classNames(styles.item, !notification.isRead && styles.itemUnread)}
            onClick={() => open(notification)}
          >
            <StatusDot color={notification.accent} />
            <span>
              <span className={styles.itemTitle}>{notification.title}</span>
              <span className={styles.itemMeta}>
                {notification.sourceLabel} · {formatRelativeTime(notification.createdAt)}
              </span>
            </span>
          </button>
        ))}
      </Popover>
    </div>
  );
}
