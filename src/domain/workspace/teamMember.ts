import type { Database } from '@/lib/supabase/database.types';
import type { ClientScope, WorkspaceRole } from './workspaceRole';

export type TeamMemberStatus = Database['public']['Enums']['team_member_status'];

export type TeamMember = {
  id: string;
  userId: string | null;
  fullName: string;
  email: string;
  role: WorkspaceRole;
  clientScope: ClientScope;
  status: TeamMemberStatus;
  lastActiveAt: string | null;
  /** Clients granted explicitly (only meaningful when clientScope is "selected"). */
  grantedClientIds: string[];
};

const STATUS_LABELS: Record<TeamMemberStatus, string> = { invited: 'Invited', active: 'Active', suspended: 'Suspended' };

export function teamMemberStatusLabel(status: TeamMemberStatus): string {
  return STATUS_LABELS[status];
}

/** Whether this person can see a client. */
export function canAccessClient(member: TeamMember, clientId: string): boolean {
  return member.status !== 'suspended' && (member.clientScope === 'all' || member.grantedClientIds.includes(clientId));
}

/** What each role may do, shown when sharing a client and in team settings. */
export const ROLE_CAPABILITIES: readonly { area: string; access: Record<WorkspaceRole, string> }[] = [
  { area: 'Dashboards & reports', access: { client_viewer: 'View', analyst: 'View', strategist: 'Edit', admin: 'Edit' } },
  { area: 'Rankings & research', access: { client_viewer: '—', analyst: 'View', strategist: 'Edit', admin: 'Edit' } },
  { area: 'Content & tasks', access: { client_viewer: 'Comment', analyst: 'Edit', strategist: 'Edit', admin: 'Edit' } },
  { area: 'Agents & automations', access: { client_viewer: '—', analyst: '—', strategist: 'Approve', admin: 'Manage' } },
  { area: 'Users, billing & settings', access: { client_viewer: '—', analyst: '—', strategist: '—', admin: 'Manage' } },
];
