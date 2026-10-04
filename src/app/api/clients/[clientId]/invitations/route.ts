import { z } from 'zod';
import { WORKSPACE_ROLES } from '@/domain/workspace/workspaceRole';
import { NotFoundError } from '@/server/http/ApiError';
import { ApiRoute } from '@/server/http/ApiRoute';
import { createEmailLinkClient } from '@/server/supabase/createEmailLinkClient';
import { TeamInvitationService } from '@/server/team/TeamInvitationService';

const inviteSchema = z.object({
  email: z.email('Enter a valid email address.').max(254),
  fullName: z.string().trim().max(120).optional(),
  role: z.enum(WORKSPACE_ROLES),
});

/** Shares a client with someone by email (inviting them to the workspace if needed). */
export const POST = new ApiRoute({
  name: 'clients.invite',
  auth: 'user',
  body: inviteSchema,
  rateLimit: { limit: 10, windowMs: 60_000 },
}).handle<{ clientId: string }>(async ({ params, body, user, supabase, log, request }) => {
  const clientId = z.uuid().safeParse(params.clientId);
  if (!clientId.success) throw new NotFoundError('That client doesn’t exist.');
  const service = new TeamInvitationService(supabase, createEmailLinkClient(), log);
  return service.inviteToClient({ clientId: clientId.data, email: body.email, fullName: body.fullName, role: body.role }, user, request.nextUrl.origin);
});
