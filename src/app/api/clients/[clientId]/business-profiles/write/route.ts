import { profileWritingRequestSchema } from '@/domain/businessProfiles/writingRequests';
import { AiProviderResolver } from '@/server/ai/AiProviderResolver';
import { BusinessProfileWritingService } from '@/server/businessProfiles/BusinessProfileWritingService';
import { ClientAccessGuard } from '@/server/clients/ClientAccessGuard';
import { ApiRoute } from '@/server/http/ApiRoute';

export const maxDuration = 60;

/** AI-written business-profile text: a review reply, a post, a description, an answer or a set of FAQs. */
export const POST = new ApiRoute({
  name: 'businessProfiles.write',
  auth: 'user',
  body: profileWritingRequestSchema,
  rateLimit: { limit: 30, windowMs: 60_000 },
}).handle<{ clientId: string }>(async ({ params, body, supabase, log }) => {
  const clientId = ClientAccessGuard.parseClientId(params.clientId);
  await new ClientAccessGuard(supabase).requireEditor(clientId);
  const result = await new BusinessProfileWritingService(await new AiProviderResolver(supabase).forClient(clientId, 'replies'), supabase).write(clientId, body);
  log.info('Business profile text written', { clientId, kind: body.kind });
  return result;
});
