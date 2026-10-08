import { z } from 'zod';
import { WORKSPACE_ROLES } from '@/domain/workspace/workspaceRole';
import { ApiRoute } from '@/server/http/ApiRoute';
import { createEmailLinkClient } from '@/server/supabase/createEmailLinkClient';
import { TeamInvitationService } from '@/server/team/TeamInvitationService';
import { WorkspaceAccessGuard } from '@/server/workspace/WorkspaceAccessGuard';

const invitationSchema = z.object({
  email: z.email('Enter a valid email address.').max(254),
  fullName: z.string().trim().max(120).optional(),
  role: z.enum(WORKSPACE_ROLES),
  clientScope: z.enum(['all', 'selected']),
  clientIds: z.array(z.uuid()).max(500).default([]),
});

/** Settings → Team: invites someone to the workspace. */
export const POST = new ApiRoute({
  name: 'workspace.invite',
  auth: 'user',
  body: invitationSchema,
  rateLimit: { limit: 20, windowMs: 60_000 },
}).handle<{ workspaceId: string }>(async ({ params, body, user, supabase, log, request }) => {
  const workspaceId = WorkspaceAccessGuard.parseWorkspaceId(params.workspaceId);
  const service = new TeamInvitationService(supabase, createEmailLinkClient(), log);
  return service.inviteToWorkspace({ workspaceId, ...body }, user, request.nextUrl.origin);
});
