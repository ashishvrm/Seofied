'use client';

import { useState } from 'react';
import { Button, DialogForm, Field, FormError, Modal, Select, TextInput, useToast } from '@/components/ui';
import { useWorkspaceAdminMutations } from '@/data/hooks/useWorkspaceAdminQueries';
import { roleLabel, WORKSPACE_ROLES, type ClientScope, type WorkspaceRole } from '@/domain/workspace/workspaceRole';
import { ApiRequestError } from '@/lib/http/ApiClient';
import { useWorkspace } from '../../workspace/WorkspaceProvider';
import { ClientAccessPicker } from './ClientAccessPicker';

const ROLE_OPTIONS = WORKSPACE_ROLES.map((role) => ({ value: role, label: roleLabel(role) }));

/** Invites someone to the workspace by email with a role and the clients they may open. */
export function InviteMemberDialog({ isOpen, onClose }: { isOpen: boolean; onClose: () => void }) {
  return (
    <Modal isOpen={isOpen} onClose={onClose} label="Invite people" width="md">
      {isOpen ? <InviteMemberForm onClose={onClose} /> : null}
    </Modal>
  );
}

function InviteMemberForm({ onClose }: { onClose: () => void }) {
  const { session } = useWorkspace();
  const { showToast } = useToast();
  const { invite } = useWorkspaceAdminMutations(session.membership.workspaceId);
  const [email, setEmail] = useState('');
  const [fullName, setFullName] = useState('');
  const [role, setRole] = useState<WorkspaceRole>('analyst');
  const [scope, setScope] = useState<ClientScope>('selected');
  const [clientIds, setClientIds] = useState<string[]>([]);
  const [error, setError] = useState('');

  const submit = () => {
    if (!/^\S+@\S+\.\S+$/.test(email.trim())) return setError('Enter a valid email address.');
    if (scope === 'selected' && clientIds.length === 0) return setError('Pick at least one client they can open.');
    setError('');
    invite.mutate(
      { email: email.trim(), fullName: fullName.trim() || undefined, role, clientScope: scope, clientIds: scope === 'selected' ? clientIds : [] },
      {
        onSuccess: ({ emailSent }) => {
          showToast(emailSent ? `Invitation sent to ${email.trim()}.` : `${email.trim()} was added, but the email didn’t send. Use “Resend invite”.`);
          onClose();
        },
        onError: (thrown) => setError(thrown instanceof ApiRequestError ? thrown.message : 'We couldn’t send the invitation.'),
      },
    );
  };

  return (
    <DialogForm
      title="Invite people"
      description="They get an email with a sign-in link. Seats are counted from the moment you invite."
      onSubmit={submit}
      actions={
        <>
          <Button onClick={onClose}>Cancel</Button>
          <Button type="submit" variant="primary" isBusy={invite.isPending}>
            Send invitation
          </Button>
        </>
      }
    >
      <Field label="Email">
        <TextInput type="email" value={email} onChange={(event) => setEmail(event.target.value)} autoFocus autoComplete="off" />
      </Field>
      <Field label="Name (optional)">
        <TextInput value={fullName} onChange={(event) => setFullName(event.target.value)} maxLength={120} autoComplete="off" />
      </Field>
      <Field label="Role">
        <Select options={ROLE_OPTIONS} value={role} onChange={setRole} />
      </Field>
      <Field label="Clients">
        <ClientAccessPicker
          scope={scope}
          clientIds={clientIds}
          onChange={(nextScope, nextIds) => {
            setScope(nextScope);
            setClientIds(nextIds);
          }}
        />
      </Field>
      {error ? <FormError>{error}</FormError> : null}
    </DialogForm>
  );
}
