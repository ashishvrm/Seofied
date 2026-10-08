import { z } from 'zod';
import { NotFoundError } from '@/server/http/ApiError';
import { ApiRoute } from '@/server/http/ApiRoute';
import { createEmailLinkClient } from '@/server/supabase/createEmailLinkClient';
import { TeamInvitationService } from '@/server/team/TeamInvitationService';

/** Settings → Team: emails a pending invitation's sign-in link again. */
export const POST = new ApiRoute({ name: 'workspace.invite.resend', auth: 'user', rateLimit: { limit: 10, windowMs: 60_000 } }).handle<{
  workspaceId: string;
  teamMemberId: string;
}>(async ({ params, user, supabase, log, request }) => {
  const teamMemberId = z.uuid().safeParse(params.teamMemberId);
  if (!teamMemberId.success) throw new NotFoundError('That person isn’t on the team.');
  return new TeamInvitationService(supabase, createEmailLinkClient(), log).resendInvitation(teamMemberId.data, user, request.nextUrl.origin);
});
