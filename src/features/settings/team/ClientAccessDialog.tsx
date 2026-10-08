'use client';

import { useState } from 'react';
import { Button, DialogForm, FormError, Modal, useToast } from '@/components/ui';
import { useTeamMutations } from '@/data/hooks/useTeamQueries';
import type { TeamMember } from '@/domain/workspace/teamMember';
import type { ClientScope } from '@/domain/workspace/workspaceRole';
import { useWorkspace } from '../../workspace/WorkspaceProvider';
import { ClientAccessPicker } from './ClientAccessPicker';

/** Changes which clients a team member may open. */
export function ClientAccessDialog({ member, onClose }: { member: TeamMember | null; onClose: () => void }) {
  return (
    <Modal isOpen={member !== null} onClose={onClose} label="Client access" width="md">
      {member ? <ClientAccessForm key={member.id} member={member} onClose={onClose} /> : null}
    </Modal>
  );
}

function ClientAccessForm({ member, onClose }: { member: TeamMember; onClose: () => void }) {
  const { session } = useWorkspace();
  const { showToast } = useToast();
  const { setClientScope, grantClientAccess, revokeClientAccess } = useTeamMutations(session.membership.workspaceId);
  const [scope, setScope] = useState<ClientScope>(member.clientScope);
  const [clientIds, setClientIds] = useState<string[]>(member.grantedClientIds);
  const [error, setError] = useState('');
  const [isSaving, setIsSaving] = useState(false);

  const save = async () => {
    if (scope === 'selected' && clientIds.length === 0) return setError('Pick at least one client, or remove them from the workspace instead.');
    setIsSaving(true);
    try {
      // Grants are saved first so narrowing to "selected" never leaves them with no clients for a moment.
      const granted = clientIds.filter((clientId) => !member.grantedClientIds.includes(clientId));
      const revoked = scope === 'selected' ? member.grantedClientIds.filter((clientId) => !clientIds.includes(clientId)) : [];
      for (const clientId of granted) await grantClientAccess.mutateAsync({ teamMemberId: member.id, clientId });
      if (scope !== member.clientScope) await setClientScope.mutateAsync({ teamMemberId: member.id, clientScope: scope });
      for (const clientId of revoked) await revokeClientAccess.mutateAsync({ teamMemberId: member.id, clientId });
      showToast(`${member.fullName}’s access updated.`);
      onClose();
    } catch {
      setError('We couldn’t save every change. Reopen to check what was saved.');
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <DialogForm
      title={`What ${member.fullName} can open`}
      onSubmit={save}
      actions={
        <>
          <Button onClick={onClose}>Cancel</Button>
          <Button type="submit" variant="primary" isBusy={isSaving}>
            Save access
          </Button>
        </>
      }
    >
      <ClientAccessPicker
        scope={scope}
        clientIds={clientIds}
        onChange={(nextScope, nextIds) => {
          setScope(nextScope);
          setClientIds(nextIds);
        }}
      />
      {error ? <FormError>{error}</FormError> : null}
    </DialogForm>
  );
}
