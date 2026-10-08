'use client';

import { Checkbox, SegmentedControl, Text } from '@/components/ui';
import type { ClientScope } from '@/domain/workspace/workspaceRole';
import { useWorkspace } from '../../workspace/WorkspaceProvider';
import styles from './Team.module.scss';

const SCOPE_OPTIONS = [
  { value: 'all', label: 'Every client' },
  { value: 'selected', label: 'Selected clients' },
] as const;

type ClientAccessPickerProps = {
  scope: ClientScope;
  clientIds: readonly string[];
  onChange: (scope: ClientScope, clientIds: string[]) => void;
};

/** Which clients someone may open: every client (including new ones) or a chosen few. */
export function ClientAccessPicker({ scope, clientIds, onChange }: ClientAccessPickerProps) {
  const { clients } = useWorkspace();
  const toggle = (clientId: string, isGranted: boolean) =>
    onChange(scope, isGranted ? [...clientIds, clientId] : clientIds.filter((granted) => granted !== clientId));

  return (
    <div className={styles.picker}>
      <SegmentedControl options={SCOPE_OPTIONS} value={scope} onChange={(next) => onChange(next, [...clientIds])} label="Client access" />
      {scope === 'all' ? (
        <Text variant="meta">Includes clients added later.</Text>
      ) : (
        <div className={styles.clientList} role="group" aria-label="Clients">
          {clients.map((client) => (
            <label key={client.id} className={styles.clientOption}>
              <Checkbox checked={clientIds.includes(client.id)} onChange={(isGranted) => toggle(client.id, isGranted)} label={client.name} />
              <span>{client.name}</span>
            </label>
          ))}
        </div>
      )}
    </div>
  );
}
