import type { TeamMember, TeamMemberStatus } from '@/domain/workspace/teamMember';
import type { ClientScope, WorkspaceRole } from '@/domain/workspace/workspaceRole';
import { SupabaseRepository } from './SupabaseRepository';

/** The workspace team directory and per-client access grants. */
export class TeamRepository extends SupabaseRepository {
  async listMembers(workspaceId: string): Promise<TeamMember[]> {
    const rows = await this.required(
      'List team members',
      this.supabase
        .from('team_members')
        .select('id, user_id, full_name, email, role, client_scope, status, last_active_at, team_member_clients(client_id)')
        .eq('workspace_id', workspaceId)
        .order('position'),
    );
    const profileNames = await this.profileNames(rows.flatMap((row) => (row.user_id ? [row.user_id] : [])));
    return rows.map((row) => ({
      id: row.id,
      userId: row.user_id,
      // Someone who has joined is shown by the name they chose, not the one typed when inviting them.
      fullName: (row.user_id && profileNames.get(row.user_id)) || row.full_name,
      email: row.email,
      role: row.role,
      clientScope: row.client_scope,
      status: row.status,
      lastActiveAt: row.last_active_at,
      grantedClientIds: row.team_member_clients.map((grant) => grant.client_id),
    }));
  }

  private async profileNames(userIds: string[]): Promise<Map<string, string>> {
    if (userIds.length === 0) return new Map();
    const profiles = await this.required('Load team profiles', this.supabase.from('profiles').select('user_id, full_name').in('user_id', userIds));
    return new Map(profiles.filter((profile) => profile.full_name.trim()).map((profile) => [profile.user_id, profile.full_name]));
  }

  /** Admins only (row level security): changes a person's workspace-wide role. */
  async updateRole(teamMemberId: string, role: WorkspaceRole): Promise<void> {
    await this.execute('Change team member role', this.supabase.from('team_members').update({ role }).eq('id', teamMemberId));
  }

  async setClientScope(teamMemberId: string, clientScope: ClientScope): Promise<void> {
    await this.execute('Change client access', this.supabase.from('team_members').update({ client_scope: clientScope }).eq('id', teamMemberId));
  }

  /** Suspending removes their workspace access at once; restoring gives it back. */
  async setStatus(teamMemberId: string, status: Extract<TeamMemberStatus, 'active' | 'suspended'>): Promise<void> {
    await this.execute('Change team member status', this.supabase.from('team_members').update({ status }).eq('id', teamMemberId));
  }

  /** Removes the person (or a pending invitation) from the workspace. */
  async remove(teamMemberId: string): Promise<void> {
    await this.execute('Remove team member', this.supabase.from('team_members').delete().eq('id', teamMemberId));
  }

  async grantClientAccess(teamMemberId: string, clientId: string): Promise<void> {
    await this.execute('Grant client access', this.supabase.from('team_member_clients').insert({ team_member_id: teamMemberId, client_id: clientId }));
  }

  /** Removes one client from a person's selected clients. */
  async revokeClientAccess(teamMemberId: string, clientId: string): Promise<void> {
    await this.execute('Revoke client access', this.supabase.from('team_member_clients').delete().eq('team_member_id', teamMemberId).eq('client_id', clientId));
  }
}
