'use client';

import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { Popover, StatusDot, TextInput } from '@/components/ui';
import { describeClientFootprint, type ClientSummary } from '@/domain/clients/client';
import { routes } from '@/domain/navigation/routes';
import type { PaletteColor } from '@/lib/ui/paletteColor';
import { useWorkspace } from '../../workspace/WorkspaceProvider';
import styles from './ClientSwitcher.module.scss';

function attentionColor(client: ClientSummary): PaletteColor {
  if (client.attentionLevel >= 2) return 'danger';
  return client.attentionLevel === 1 ? 'chart-4' : 'success';
}

/** The sidebar card showing the current client (or the workspace) with a searchable switcher. */
export function ClientSwitcher({ activeClient }: { activeClient: ClientSummary | null }) {
  const router = useRouter();
  const { session, clients, permissions } = useWorkspace();
  const [isOpen, setIsOpen] = useState(false);
  const [search, setSearch] = useState('');

  const matchingClients = clients.filter((client) => client.name.toLowerCase().includes(search.trim().toLowerCase()));
  const close = () => {
    setIsOpen(false);
    setSearch('');
  };
  const goTo = (path: string) => {
    close();
    router.push(path);
  };

  return (
    <div className={styles.wrapper}>
      <button type="button" className={styles.trigger} onClick={() => setIsOpen(!isOpen)} aria-expanded={isOpen} aria-haspopup="dialog">
        <span className={styles.label}>{activeClient ? 'Client' : 'Workspace'}</span>
        <span className={styles.name}>
          <span>{activeClient?.name ?? session.membership.workspaceName}</span>
          <span className={styles.chevron}>⌄</span>
        </span>
        <span className={styles.footprint}>{activeClient ? describeClientFootprint(activeClient) : `${clients.length} clients`}</span>
      </button>

      <Popover isOpen={isOpen} onClose={close} label="Switch client" width="sm">
        <TextInput
          appearance="pill"
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          placeholder="Find a client"
          aria-label="Find a client"
          autoFocus
        />
        <div className={styles.list}>
          {matchingClients.map((client) => (
            <button key={client.id} type="button" className={styles.option} onClick={() => goTo(routes.clientScreen(client.id, 'overview'))}>
              <StatusDot color={attentionColor(client)} />
              <span>
                <span className={styles.optionName}>{client.name}</span>
                <span className={styles.optionIndustry}>{client.industry}</span>
              </span>
              {client.id === activeClient?.id ? <span className={styles.current}>✓</span> : null}
            </button>
          ))}
          {matchingClients.length === 0 ? <p className={styles.empty}>No clients match “{search}”.</p> : null}
        </div>
        <div className={styles.actions}>
          <button type="button" className={styles.allClients} onClick={() => goTo(routes.portfolio())}>
            All clients
          </button>
          {permissions.canCreateClients ? (
            <button type="button" className={styles.newClient} onClick={() => goTo(routes.onboarding())}>
              New client +
            </button>
          ) : null}
        </div>
      </Popover>
    </div>
  );
}
