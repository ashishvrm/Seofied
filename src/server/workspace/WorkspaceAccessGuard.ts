import 'server-only';
import { z } from 'zod';
import type { WorkspaceRole } from '@/domain/workspace/workspaceRole';
import { ForbiddenError, NotFoundError } from '@/server/http/ApiError';
import type { ServerSupabase } from '@/server/supabase/createServerSupabase';

/** Checks the signed-in person's role in a workspace before a route does work row level security wouldn't stop (encryption, emails). */
export class WorkspaceAccessGuard {
  constructor(private readonly supabase: ServerSupabase) {}

  /** Validates a [workspaceId] route segment. */
  static parseWorkspaceId(value: string): string {
    const parsed = z.uuid().safeParse(value);
    if (!parsed.success) throw new NotFoundError('That workspace doesn’t exist.');
    return parsed.data;
  }

  async role(workspaceId: string, userId: string): Promise<WorkspaceRole> {
    const { data } = await this.supabase.from('workspace_members').select('role').eq('workspace_id', workspaceId).eq('user_id', userId).maybeSingle();
    if (!data) throw new NotFoundError('That workspace doesn’t exist or you’re not a member.');
    return data.role;
  }

  async requireAdmin(workspaceId: string, userId: string): Promise<void> {
    if ((await this.role(workspaceId, userId)) !== 'admin') throw new ForbiddenError('Only workspace admins can change this.');
  }
}
