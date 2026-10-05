'use client';

import { useQueryClient } from '@tanstack/react-query';
import { useState, type FormEvent } from 'react';
import { Accent, Avatar, Button, FormError, Modal, Select, StatusDot, TextInput, useToast } from '@/components/ui';
import { teamKey, useTeamMutations, useTeamQuery } from '@/data/hooks/useTeamQueries';
import type { ClientSummary } from '@/domain/clients/client';
import { canAccessClient, ROLE_CAPABILITIES, teamMemberStatusLabel, type TeamMember } from '@/domain/workspace/teamMember';
import { roleLabel, WORKSPACE_ROLES, type WorkspaceRole } from '@/domain/workspace/workspaceRole';
import { apiClient, ApiRequestError } from '@/lib/http/ApiClient';
import { useWorkspace } from '../workspace/WorkspaceProvider';
import styles from './ShareProjectDialog.module.scss';

const ROLE_OPTIONS = WORKSPACE_ROLES.map((role) => ({ value: role, label: roleLabel(role) }));

type InvitationResponse = { outcome: 'invited' | 'granted' | 'already_has_access'; emailSent: boolean };

/** Share a client: invite people by email, see who has access and what each role can do. */
export function ShareProjectDialog({ client, isOpen, onClose }: { client: ClientSummary; isOpen: boolean; onClose: () => void }) {
  return (
    <Modal isOpen={isOpen} onClose={onClose} label={`Share ${client.name}`} width="lg">
      <ShareProjectContent client={client} onClose={onClose} />
    </Modal>
  );
}

function ShareProjectContent({ client, onClose }: { client: ClientSummary; onClose: () => void }) {
  const { session, permissions } = useWorkspace();
  const workspaceId = session.membership.workspaceId;
  const team = useTeamQuery(workspaceId);
  const { updateRole, revokeClientAccess } = useTeamMutations(workspaceId);
  const queryClient = useQueryClient();
  const { showToast } = useToast();
  const [email, setEmail] = useState('');
  const [role, setRole] = useState<WorkspaceRole>('client_viewer');
  const [error, setError] = useState('');
  const [isInviting, setIsInviting] = useState(false);

  const peopleWithAccess = (team.data ?? []).filter((member) => canAccessClient(member, client.id));
  const roleOptions = permissions.canManageWorkspace ? ROLE_OPTIONS : ROLE_OPTIONS.filter((option) => option.value === 'client_viewer');

  const invite = async (event: FormEvent) => {
    event.preventDefault();
    setIsInviting(true);
    setError('');
    try {
      const result = await apiClient.post<InvitationResponse>(`/api/clients/${client.id}/invitations`, { email: email.trim(), role });
      await queryClient.invalidateQueries({ queryKey: teamKey(workspaceId) });
      setEmail('');
      showToast(invitationMessage(result, email.trim()));
    } catch (thrown) {
      setError(thrown instanceof ApiRequestError ? thrown.message : 'We couldn’t send that invite.');
    } finally {
      setIsInviting(false);
    }
  };

  return (
    <div className={styles.dialog}>
      <div className={styles.header}>
        <div>
          <h2 className={styles.title}>
            Share <Accent>{client.name}</Accent>
          </h2>
          <p className={styles.subtitle}>Invite teammates or client stakeholders. What they see depends on their role.</p>
        </div>
        <button type="button" className={styles.close} onClick={onClose} aria-label="Close">
          ×
        </button>
      </div>

      {permissions.canEditClientData ? (
        <form className={styles.inviteRow} onSubmit={invite}>
          <TextInput
            appearance="pill"
            type="email"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            placeholder="name@company.com"
            aria-label="Email to invite"
          />
          <Select options={roleOptions} value={role} onChange={setRole} aria-label="Role" />
          <Button type="submit" variant="primary" isBusy={isInviting} disabled={!email.trim()}>
            Invite
          </Button>
        </form>
      ) : null}
      <FormError>{error}</FormError>

      <RoleCapabilityTable />

      <div className={styles.people}>
        <span className={styles.sectionLabel}>People with access</span>
        {peopleWithAccess.map((member) => (
          <PersonRow
            key={member.id}
            member={member}
            canChangeRole={permissions.canManageWorkspace}
            canRevoke={permissions.canEditClientData && member.clientScope === 'selected'}
            onRoleChange={(nextRole) => updateRole.mutate({ teamMemberId: member.id, role: nextRole })}
            onRevoke={() => revokeClientAccess.mutate({ teamMemberId: member.id, clientId: client.id })}
          />
        ))}
      </div>
    </div>
  );
}

function invitationMessage(result: InvitationResponse, email: string): string {
  if (result.outcome === 'already_has_access') return `${email} already has access to this client.`;
  if (!result.emailSent) return `${email} now has access. We couldn’t send the email just now — ask them to sign in with this address.`;
  return result.outcome === 'invited' ? `Invite sent to ${email}.` : `${email} can now see this client — we emailed them a link.`;
}

function RoleCapabilityTable() {
  return (
    <div className={styles.matrix} role="table" aria-label="What each role can do">
      <div className={styles.matrixRow} role="row">
        <span role="columnheader">What each role can do</span>
        {WORKSPACE_ROLES.map((role) => (
          <span key={role} role="columnheader" className={styles.matrixRole}>
            {roleLabel(role)}
          </span>
        ))}
      </div>
      {ROLE_CAPABILITIES.map((capability) => (
        <div key={capability.area} className={styles.matrixRow} role="row">
          <span role="cell" className={styles.matrixArea}>
            {capability.area}
          </span>
          {WORKSPACE_ROLES.map((role) => (
            <span key={role} role="cell" className={styles.matrixValue}>
              {capability.access[role]}
            </span>
          ))}
        </div>
      ))}
    </div>
  );
}

type PersonRowProps = {
  member: TeamMember;
  canChangeRole: boolean;
  canRevoke: boolean;
  onRoleChange: (role: WorkspaceRole) => void;
  onRevoke: () => void;
};

function PersonRow({ member, canChangeRole, canRevoke, onRoleChange, onRevoke }: PersonRowProps) {
  return (
    <div className={styles.person}>
      <Avatar name={member.fullName} size="sm" />
      <span className={styles.personText}>
        <span className={styles.personName}>{member.fullName}</span>
        <span className={styles.personMeta}>
          <StatusDot color={member.status === 'active' ? 'success' : 'chart-4'} size="sm" />
          {teamMemberStatusLabel(member.status)} · {member.email}
        </span>
      </span>
      {canChangeRole ? (
        <Select size="sm" options={ROLE_OPTIONS} value={member.role} onChange={onRoleChange} aria-label={`${member.fullName}'s role`} />
      ) : (
        <span className={styles.personRole}>{roleLabel(member.role)}</span>
      )}
      {canRevoke ? (
        <button type="button" className={styles.revoke} onClick={onRevoke} aria-label={`Remove ${member.fullName} from this client`}>
          ×
        </button>
      ) : (
        <span className={styles.revokePlaceholder} title={member.clientScope === 'all' ? 'Has access to every client' : undefined} />
      )}
    </div>
  );
}
