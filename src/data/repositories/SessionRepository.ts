import type { WorkspaceSession } from '@/domain/workspace/session';
import { SupabaseRepository } from './SupabaseRepository';

const ACTIVITY_THROTTLE_MS = 5 * 60 * 1000;

/** The signed-in person: their profile and the workspace they belong to. */
export class SessionRepository extends SupabaseRepository {
  private lastActivityRecordedAt = 0;

  /** Null when nobody is signed in, or the person has no workspace yet. */
  async loadCurrent(): Promise<WorkspaceSession | null> {
    const { data: auth } = await this.supabase.auth.getUser();
    const user = auth.user;
    if (!user) return null;

    const [membership, profile] = await Promise.all([
      this.optional(
        'Load workspace membership',
        this.supabase
          .from('workspace_members')
          .select('workspace_id, role, client_scope, workspaces(name, plan)')
          .eq('user_id', user.id)
          .order('created_at')
          .limit(1)
          .maybeSingle(),
      ),
      this.optional('Load profile', this.supabase.from('profiles').select('full_name, job_title').eq('user_id', user.id).maybeSingle()),
    ]);
    if (!membership || !membership.workspaces) return null;

    return {
      user: {
        userId: user.id,
        email: user.email ?? '',
        fullName: profile?.full_name || (user.user_metadata?.full_name as string | undefined) || '',
        jobTitle: profile?.job_title ?? '',
      },
      membership: {
        workspaceId: membership.workspace_id,
        workspaceName: membership.workspaces.name,
        plan: membership.workspaces.plan,
        role: membership.role,
        clientScope: membership.client_scope,
      },
    };
  }

  async updateProfile(userId: string, changes: { fullName: string; jobTitle?: string }): Promise<void> {
    await this.execute(
      'Update profile',
      this.supabase
        .from('profiles')
        .upsert({ user_id: userId, full_name: changes.fullName.trim(), ...(changes.jobTitle !== undefined ? { job_title: changes.jobTitle.trim() } : {}) }),
    );
  }

  /** Marks the person as active (shown as "last active" to their team), at most every few minutes. */
  async recordActivity(userId: string): Promise<void> {
    const now = Date.now();
    if (now - this.lastActivityRecordedAt < ACTIVITY_THROTTLE_MS) return;
    this.lastActivityRecordedAt = now;
    await this.execute(
      'Record activity',
      this.supabase
        .from('profiles')
        .update({ last_seen_at: new Date(now).toISOString() })
        .eq('user_id', userId),
    );
  }
}
