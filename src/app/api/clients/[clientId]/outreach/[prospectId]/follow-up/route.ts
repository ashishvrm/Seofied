import { z } from 'zod';
import { AiProviderResolver } from '@/server/ai/AiProviderResolver';
import { ClientAccessGuard } from '@/server/clients/ClientAccessGuard';
import { NotFoundError } from '@/server/http/ApiError';
import { ApiRoute } from '@/server/http/ApiRoute';
import { OutreachWritingService } from '@/server/outreach/OutreachWritingService';

/** An AI-drafted next email for a link-building prospect, matched to where the conversation stands. */
export const POST = new ApiRoute({
  name: 'outreach.draftFollowUp',
  auth: 'user',
  rateLimit: { limit: 20, windowMs: 60_000 },
}).handle<{ clientId: string; prospectId: string }>(async ({ params, user, supabase, log }) => {
  const clientId = ClientAccessGuard.parseClientId(params.clientId);
  const prospectId = z.uuid().safeParse(params.prospectId);
  if (!prospectId.success) throw new NotFoundError('That prospect no longer exists.');
  await new ClientAccessGuard(supabase).requireEditor(clientId);
  const draft = await new OutreachWritingService(await new AiProviderResolver(supabase).forClient(clientId, 'replies'), supabase).draftFollowUp(
    clientId,
    prospectId.data,
    user.id,
  );
  log.info('Outreach follow-up drafted', { clientId, prospectId: prospectId.data, characters: draft.length });
  return { draft };
});
