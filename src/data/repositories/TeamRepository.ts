import type { TeamMember } from '@/domain/workspace/teamMember';
import type { WorkspaceRole } from '@/domain/workspace/workspaceRole';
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
    return rows.map((row) => ({
      id: row.id,
      userId: row.user_id,
      fullName: row.full_name,
      email: row.email,
      role: row.role,
      clientScope: row.client_scope,
      status: row.status,
      lastActiveAt: row.last_active_at,
      grantedClientIds: row.team_member_clients.map((grant) => grant.client_id),
    }));
  }

  /** Admins only (row level security): changes a person's workspace-wide role. */
  async updateRole(teamMemberId: string, role: WorkspaceRole): Promise<void> {
    await this.execute('Change team member role', this.supabase.from('team_members').update({ role }).eq('id', teamMemberId));
  }

  /** Removes one client from a person's selected clients. */
  async revokeClientAccess(teamMemberId: string, clientId: string): Promise<void> {
    await this.execute('Revoke client access', this.supabase.from('team_member_clients').delete().eq('team_member_id', teamMemberId).eq('client_id', clientId));
  }
}
