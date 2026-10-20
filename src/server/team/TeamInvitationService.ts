import 'server-only';
import type { SupabaseClient, User } from '@supabase/supabase-js';
import type { ClientScope, WorkspaceRole } from '@/domain/workspace/workspaceRole';
import { ConflictError, ForbiddenError, NotFoundError, UpstreamError } from '@/server/http/ApiError';
import type { Logger } from '@/server/logging';
import type { ServerSupabase } from '@/server/supabase/createServerSupabase';

export type ClientInvitation = { clientId: string; email: string; fullName?: string; role: WorkspaceRole };

export type WorkspaceInvitation = {
  workspaceId: string;
  email: string;
  fullName?: string;
  role: WorkspaceRole;
  clientScope: ClientScope;
  /** The clients they may open when the scope is "selected". */
  clientIds: string[];
};

export type InvitationResult = {
  teamMemberId: string;
  /** "invited" for someone new; "granted" when they were already on the team. */
  outcome: 'invited' | 'granted' | 'already_has_access';
  emailSent: boolean;
};

/**
 * Invites people: adds them to the team directory (or extends an existing member's access) and
 * emails them a sign-in link. All writes run as the inviter, so row level security enforces who
 * may invite whom; the database records each change in the audit trail.
 */
export class TeamInvitationService {
  constructor(
    private readonly supabase: ServerSupabase,
    private readonly emailLinks: SupabaseClient,
    private readonly log: Logger,
  ) {}

  async inviteToClient(invitation: ClientInvitation, inviter: User, appOrigin: string): Promise<InvitationResult> {
    const email = invitation.email.trim().toLowerCase();
    const client = await this.loadClient(invitation.clientId);
    const inviterRole = await this.loadInviterRole(client.workspace_id, inviter.id);
    if (inviterRole === 'client_viewer') throw new ForbiddenError('Client viewers can’t share projects.');
    if (inviterRole !== 'admin' && invitation.role !== 'client_viewer')
      throw new ForbiddenError('Only admins can invite people with edit access. Invite them as a client viewer instead.');

    const existing = await this.findTeamMember(client.workspace_id, email);
    let teamMemberId: string;
    let outcome: InvitationResult['outcome'];
    if (existing) {
      teamMemberId = existing.id;
      outcome = await this.extendAccess(existing, client.id);
    } else {
      teamMemberId = await this.createTeamMember(client.workspace_id, email, invitation);
      await this.grantClient(teamMemberId, client.id);
      outcome = 'invited';
    }

    const emailSent = outcome === 'already_has_access' ? false : await this.sendSignInLink(email, invitation.fullName, appOrigin);
    this.log.info('Client shared', { clientId: client.id, outcome, emailSent });
    return { teamMemberId, outcome, emailSent };
  }

  /** Settings → Team: adds someone to the workspace with a role and the clients they may open. */
  async inviteToWorkspace(invitation: WorkspaceInvitation, inviter: User, appOrigin: string): Promise<InvitationResult> {
    const email = invitation.email.trim().toLowerCase();
    const inviterRole = await this.loadInviterRole(invitation.workspaceId, inviter.id);
    if (inviterRole !== 'admin') throw new ForbiddenError('Only admins can invite people to the workspace.');
    if (await this.findTeamMember(invitation.workspaceId, email)) throw new ConflictError(`${email} is already on the team.`);
    if (invitation.clientScope === 'selected' && invitation.clientIds.length === 0) throw new ConflictError('Pick at least one client they can open.');

    const teamMemberId = await this.createTeamMember(invitation.workspaceId, email, invitation, invitation.clientScope);
    if (invitation.clientScope === 'selected') {
      for (const clientId of new Set(invitation.clientIds)) await this.grantClient(teamMemberId, clientId);
    }
    const emailSent = await this.sendSignInLink(email, invitation.fullName, appOrigin);
    this.log.info('Workspace invitation sent', { workspaceId: invitation.workspaceId, role: invitation.role, emailSent });
    return { teamMemberId, outcome: 'invited', emailSent };
  }

  /** Sends a pending invitation's sign-in link again. */
  async resendInvitation(teamMemberId: string, inviter: User, appOrigin: string): Promise<{ emailSent: boolean }> {
    const { data: member } = await this.supabase.from('team_members').select('workspace_id, email, full_name, status').eq('id', teamMemberId).maybeSingle();
    if (!member) throw new NotFoundError('That person isn’t on the team.');
    if ((await this.loadInviterRole(member.workspace_id, inviter.id)) !== 'admin') throw new ForbiddenError('Only admins can resend invitations.');
    if (member.status !== 'invited') throw new ConflictError(`${member.full_name} has already joined.`);
    const emailSent = await this.sendSignInLink(member.email, member.full_name, appOrigin);
    this.log.info('Invitation resent', { teamMemberId, emailSent });
    return { emailSent };
  }

  private async loadClient(clientId: string) {
    const { data } = await this.supabase.from('clients').select('id, name, workspace_id').eq('id', clientId).maybeSingle();
    if (!data) throw new NotFoundError('That client doesn’t exist or isn’t shared with you.');
    return data;
  }

  private async loadInviterRole(workspaceId: string, userId: string): Promise<WorkspaceRole> {
    const { data } = await this.supabase.from('workspace_members').select('role').eq('workspace_id', workspaceId).eq('user_id', userId).maybeSingle();
    if (!data) throw new ForbiddenError('You’re not a member of this workspace.');
    return data.role;
  }

  private async findTeamMember(workspaceId: string, email: string) {
    const { data } = await this.supabase
      .from('team_members')
      .select('id, role, client_scope, team_member_clients(client_id)')
      .eq('workspace_id', workspaceId)
      .eq('email', email)
      .maybeSingle();
    return data;
  }

  private async extendAccess(
    member: { id: string; client_scope: string; team_member_clients: { client_id: string }[] },
    clientId: string,
  ): Promise<InvitationResult['outcome']> {
    const alreadyGranted = member.client_scope === 'all' || member.team_member_clients.some((grant) => grant.client_id === clientId);
    if (alreadyGranted) return 'already_has_access';
    await this.grantClient(member.id, clientId);
    return 'granted';
  }

  private async createTeamMember(
    workspaceId: string,
    email: string,
    invitation: { fullName?: string; role: WorkspaceRole },
    clientScope: ClientScope = 'selected',
  ): Promise<string> {
    const { data, error } = await this.supabase
      .from('team_members')
      .insert({
        workspace_id: workspaceId,
        email,
        full_name: invitation.fullName?.trim() || email.split('@')[0],
        role: invitation.role,
        client_scope: clientScope,
        status: 'invited',
      })
      .select('id')
      .single();
    // The plan's seat limit is enforced by the database; its message says what to do.
    if (error?.code === '23514') throw new ConflictError(error.message);
    if (error || !data) throw new UpstreamError('We couldn’t add that person to the team.', error);
    return data.id;
  }

  private async grantClient(teamMemberId: string, clientId: string): Promise<void> {
    const { error } = await this.supabase.from('team_member_clients').insert({ team_member_id: teamMemberId, client_id: clientId });
    if (error) throw new UpstreamError('We couldn’t give that person access to this client.', error);
  }

  /** Emails a link that signs the person in (creating their account) and lands on the invite page. */
  private async sendSignInLink(email: string, fullName: string | undefined, appOrigin: string): Promise<boolean> {
    const { error } = await this.emailLinks.auth.signInWithOtp({
      email,
      options: { shouldCreateUser: true, emailRedirectTo: `${appOrigin}/auth/accept`, data: fullName ? { full_name: fullName } : undefined },
    });
    if (error) {
      this.log.warn('Invite email could not be sent', { reason: error.message, status: error.status });
      return false;
    }
    return true;
  }
}
