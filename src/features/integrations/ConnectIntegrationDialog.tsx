'use client';

import { useState } from 'react';
import { Accent, Button, Checkbox, DialogForm, FormError, Modal, Text, useToast } from '@/components/ui';
import { useIntegrationMutations } from '@/data/hooks/useIntegrationQueries';
import {
  DEFAULT_INTEGRATION_SCOPES,
  INTEGRATION_SCOPES,
  integrationDefinition,
  type IntegrationScope,
} from '@/domain/integrations/integrationCatalog';
import { useWorkspace } from '../workspace/WorkspaceProvider';
import styles from './ConnectIntegrationDialog.module.scss';

const WRITE_SCOPE: IntegrationScope = 'Write access (publish, create tickets)';

type ConnectIntegrationDialogProps = {
  /** The provider to connect, or null when the dialog is closed. */
  providerKey: string | null;
  onClose: () => void;
};

/** Asks which permissions to grant, then connects the tool for the whole workspace. */
export function ConnectIntegrationDialog({ providerKey, onClose }: ConnectIntegrationDialogProps) {
  return (
    <Modal isOpen={providerKey !== null} onClose={onClose} label="Connect a tool" width="sm">
      {providerKey ? <ConnectIntegrationForm key={providerKey} providerKey={providerKey} onClose={onClose} /> : null}
    </Modal>
  );
}

function ConnectIntegrationForm({ providerKey, onClose }: { providerKey: string; onClose: () => void }) {
  const { session } = useWorkspace();
  const { connect } = useIntegrationMutations(session.membership.workspaceId);
  const { showToast } = useToast();
  const provider = integrationDefinition(providerKey);
  const [scopes, setScopes] = useState<readonly IntegrationScope[]>(DEFAULT_INTEGRATION_SCOPES);
  const [error, setError] = useState('');

  const toggleScope = (scope: IntegrationScope, isGranted: boolean) =>
    setScopes((current) => (isGranted ? [...current, scope] : current.filter((granted) => granted !== scope)));

  const submit = () => {
    if (scopes.length === 0) return setError('Grant at least one permission.');
    const access = scopes.includes(WRITE_SCOPE) ? 'Read and write' : 'Read only';
    connect.mutate(
      { providerKey, statusDetail: `${access} · waiting for first sync` },
      {
        onSuccess: () => {
          showToast(`${provider.name} connected.`);
          onClose();
        },
        onError: () => setError(`We couldn’t connect ${provider.name}. Please try again.`),
      },
    );
  };

  return (
    <DialogForm
      title={
        <>
          Connect <Accent>{provider.name}</Accent>
        </>
      }
      description={`${provider.description}. The connection is shared by everyone in ${session.membership.workspaceName}.`}
      onSubmit={submit}
      actions={
        <>
          <Button onClick={onClose}>Cancel</Button>
          <Button type="submit" variant="primary" isBusy={connect.isPending}>
            Connect
          </Button>
        </>
      }
    >
      <fieldset className={styles.scopes}>
        <Text as="legend" variant="label">
          Seofied may
        </Text>
        {INTEGRATION_SCOPES.map((scope) => (
          <label key={scope} className={styles.scope}>
            <Checkbox checked={scopes.includes(scope)} onChange={(isGranted) => toggleScope(scope, isGranted)} label={scope} />
            <span>{scope}</span>
          </label>
        ))}
      </fieldset>
      <FormError>{error}</FormError>
    </DialogForm>
  );
}
