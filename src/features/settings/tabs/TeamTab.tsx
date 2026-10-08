'use client';

import { useState } from 'react';
import { Avatar, Badge, Button, Card, CardHeader, ConfirmDialog, EmptyState, LoadingState, Select, Text, useToast } from '@/components/ui';
import { useTeamMutations, useTeamQuery } from '@/data/hooks/useTeamQueries';
import { useWorkspaceAdminMutations } from '@/data/hooks/useWorkspaceAdminQueries';
import { ROLE_CAPABILITIES, teamMemberStatusLabel, type TeamMember } from '@/domain/workspace/teamMember';
import { roleLabel, WORKSPACE_ROLES, type WorkspaceRole } from '@/domain/workspace/workspaceRole';
import { formatRelativeTimeInline, pluralize } from '@/lib/format/formatters';
import type { PaletteColor } from '@/lib/ui/paletteColor';
import { useWorkspace } from '../../workspace/WorkspaceProvider';
import { ClientAccessDialog } from '../team/ClientAccessDialog';
import { InviteMemberDialog } from '../team/InviteMemberDialog';
import teamStyles from '../team/Team.module.scss';
import styles from './SettingsTabs.module.scss';

const ROLE_OPTIONS = WORKSPACE_ROLES.map((role) => ({ value: role, label: roleLabel(role) }));
const STATUS_COLORS: Record<TeamMember['status'], PaletteColor> = { active: 'success', invited: 'chart-4', suspended: 'danger' };

type PendingAction = { kind: 'suspend' | 'restore' | 'remove'; member: TeamMember };

/** The team: who has access, with which role and to which clients. Admins can change it; everyone can see it. */
export function TeamTab() {
  const { session, permissions } = useWorkspace();
  const { workspaceId } = session.membership;
  const { showToast } = useToast();
  const team = useTeamQuery(workspaceId);
  const { updateRole, setStatus, remove } = useTeamMutations(workspaceId);
  const { resendInvitation } = useWorkspaceAdminMutations(workspaceId);
  const [isInviting, setIsInviting] = useState(false);
  const [editingAccess, setEditingAccess] = useState<TeamMember | null>(null);
  const [pending, setPending] = useState<PendingAction | null>(null);
  const canManage = permissions.canManageWorkspace;

  const changeRole = (member: TeamMember, role: WorkspaceRole) =>
    updateRole.mutate(
      { teamMemberId: member.id, role },
      { onSuccess: () => showToast(`${member.fullName} is now ${roleLabel(role).toLowerCase()}.`), onError: () => showToast('We couldn’t change the role.') },
    );

  const resend = (member: TeamMember) =>
    resendInvitation.mutate(member.id, {
      onSuccess: ({ emailSent }) => showToast(emailSent ? `Invitation sent to ${member.email} again.` : 'The email didn’t send. Try again in a minute.'),
      onError: () => showToast('We couldn’t resend the invitation.'),
    });

  const confirmPending = () => {
    if (!pending) return;
    const { kind, member } = pending;
    const done = { onSettled: () => setPending(null), onError: () => showToast('That didn’t work. Please try again.') };
    if (kind === 'remove') remove.mutate(member.id, { ...done, onSuccess: () => showToast(`${member.fullName} was removed.`) });
    else
      setStatus.mutate(
        { teamMemberId: member.id, status: kind === 'suspend' ? 'suspended' : 'active' },
        {
          ...done,
          onSuccess: () => showToast(kind === 'suspend' ? `${member.fullName} can’t sign in to this workspace now.` : `${member.fullName}’s access is back.`),
        },
      );
  };

  const members = team.data ?? [];
  return (
    <>
      <Card>
        <CardHeader
          title="Team"
          description={`${pluralize(members.length, 'person', 'people')} in ${session.membership.workspaceName}.`}
          action={
            canManage ? (
              <Button size="sm" variant="primary" onClick={() => setIsInviting(true)}>
                Invite people
              </Button>
            ) : null
          }
        />
        {team.isPending ? (
          <LoadingState message="Loading the team…" />
        ) : team.isError ? (
          <EmptyState tone="error" message="We couldn’t load the team." />
        ) : (
          <ul className={styles.list}>
            {members.map((member) => {
              const isYou = member.userId === session.user.userId;
              const canEditMember = canManage && !isYou;
              return (
                <li key={member.id} className={styles.row}>
                  <span className={teamStyles.member}>
                    <Avatar name={member.fullName} />
                    <span className={teamStyles.memberText}>
                      <span className={teamStyles.memberName}>
                        {member.fullName}
                        {isYou ? <Text variant="meta">(you)</Text> : null}
                        {member.status !== 'active' ? <Badge color={STATUS_COLORS[member.status]}>{teamMemberStatusLabel(member.status)}</Badge> : null}
                      </span>
                      <Text variant="meta">
                        {member.email}
                        {member.lastActiveAt ? ` · active ${formatRelativeTimeInline(member.lastActiveAt)}` : ''}
                      </Text>
                    </span>
                  </span>
                  <div className={styles.rowActions}>
                    {canEditMember ? (
                      <Select
                        size="sm"
                        className={styles.rowSelect}
                        options={ROLE_OPTIONS}
                        value={member.role}
                        onChange={(role) => changeRole(member, role)}
                        aria-label={`${member.fullName}’s role`}
                      />
                    ) : (
                      <Text variant="meta">{roleLabel(member.role)}</Text>
                    )}
                    <Button size="sm" variant="ghost" onClick={() => setEditingAccess(member)} disabled={!canEditMember}>
                      {member.clientScope === 'all' ? 'All clients' : pluralize(member.grantedClientIds.length, 'client')}
                    </Button>
                    {canEditMember && member.status === 'invited' ? (
                      <Button size="sm" variant="ghost" onClick={() => resend(member)}>
                        Resend invite
                      </Button>
                    ) : null}
                    {canEditMember && member.status !== 'invited' ? (
                      <Button size="sm" variant="ghost" onClick={() => setPending({ kind: member.status === 'suspended' ? 'restore' : 'suspend', member })}>
                        {member.status === 'suspended' ? 'Restore' : 'Suspend'}
                      </Button>
                    ) : null}
                    {canEditMember ? (
                      <Button size="sm" variant="ghost" onClick={() => setPending({ kind: 'remove', member })}>
                        Remove
                      </Button>
                    ) : null}
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </Card>

      <Card>
        <CardHeader title="What each role can do" />
        <div className={teamStyles.tableScroll}>
          <table className={teamStyles.capabilities}>
            <thead>
              <tr>
                <th scope="col">Area</th>
                {WORKSPACE_ROLES.map((role) => (
                  <th key={role} scope="col">
                    {roleLabel(role)}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {ROLE_CAPABILITIES.map((capability) => (
                <tr key={capability.area}>
                  <th scope="row">{capability.area}</th>
                  {WORKSPACE_ROLES.map((role) => (
                    <td key={role}>{capability.access[role]}</td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>

      <InviteMemberDialog isOpen={isInviting} onClose={() => setIsInviting(false)} />
      <ClientAccessDialog member={editingAccess} onClose={() => setEditingAccess(null)} />
      <ConfirmDialog
        isOpen={pending !== null}
        title={
          pending?.kind === 'remove'
            ? `Remove ${pending.member.fullName}?`
            : pending?.kind === 'suspend'
              ? `Suspend ${pending.member.fullName}?`
              : `Restore ${pending?.member.fullName ?? ''}’s access?`
        }
        description={
          pending?.kind === 'remove'
            ? 'They lose access at once. Their work, comments and approvals stay.'
            : pending?.kind === 'suspend'
              ? 'They can’t open the workspace until you restore them. Nothing they did is deleted.'
              : 'They get back the role and clients they had before.'
        }
        confirmLabel={pending?.kind === 'remove' ? 'Remove' : pending?.kind === 'suspend' ? 'Suspend' : 'Restore'}
        tone={pending?.kind === 'restore' ? 'default' : 'danger'}
        isBusy={setStatus.isPending || remove.isPending}
        onConfirm={confirmPending}
        onCancel={() => setPending(null)}
      />
    </>
  );
}
