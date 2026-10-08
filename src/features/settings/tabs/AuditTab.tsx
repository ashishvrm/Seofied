'use client';

import { useState } from 'react';
import { Button, Card, CardHeader, EmptyState, LoadingState, Text, TextInput } from '@/components/ui';
import { useAuditEventsQuery } from '@/data/hooks/useWorkspaceAdminQueries';
import { formatDateTime } from '@/lib/format/formatters';
import { useWorkspace } from '../../workspace/WorkspaceProvider';
import styles from './SettingsTabs.module.scss';

/** Who changed what, newest first. Written by the database itself, so it can't be edited or skipped. Admins only. */
export function AuditTab() {
  const { session, clients } = useWorkspace();
  const audit = useAuditEventsQuery(session.membership.workspaceId);
  const [filter, setFilter] = useState('');
  const needle = filter.trim().toLowerCase();
  const events = (audit.data?.pages.flat() ?? []).filter(
    (event) => !needle || event.action.toLowerCase().includes(needle) || event.actorLabel.toLowerCase().includes(needle),
  );
  const clientName = (clientId: string | null) => clients.find((client) => client.id === clientId)?.name;

  return (
    <Card>
      <CardHeader
        title="Audit log"
        description="Team, access, API key, AI provider, integration and client changes."
        action={
          <TextInput
            appearance="pill"
            value={filter}
            onChange={(event) => setFilter(event.target.value)}
            placeholder="Filter"
            aria-label="Filter the audit log"
          />
        }
      />
      {audit.isPending ? (
        <LoadingState message="Loading the audit log…" />
      ) : audit.isError ? (
        <EmptyState tone="error" message="We couldn’t load the audit log." />
      ) : events.length ? (
        <ul className={styles.list}>
          {events.map((event) => (
            <li key={event.id} className={styles.row}>
              <span className={styles.rowText}>
                <span className={styles.rowTitle}>{event.action}</span>
                <Text variant="meta">
                  {event.actorLabel} · {formatDateTime(event.occurredAt)}
                  {clientName(event.clientId) ? ` · ${clientName(event.clientId)}` : ''}
                </Text>
              </span>
            </li>
          ))}
        </ul>
      ) : (
        <EmptyState message={needle ? 'Nothing matches the filter in what’s loaded.' : 'No changes recorded yet.'} />
      )}
      {audit.hasNextPage ? (
        <div className={styles.formActions}>
          <Button size="sm" onClick={() => audit.fetchNextPage()} isBusy={audit.isFetchingNextPage}>
            Load older
          </Button>
        </div>
      ) : null}
    </Card>
  );
}
