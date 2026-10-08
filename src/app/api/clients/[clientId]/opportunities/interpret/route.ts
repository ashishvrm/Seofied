import { z } from 'zod';
import { AiProviderResolver } from '@/server/ai/AiProviderResolver';
import { ClientAccessGuard } from '@/server/clients/ClientAccessGuard';
import { ApiRoute } from '@/server/http/ApiRoute';
import { OpportunityQueryInterpreter } from '@/server/opportunities/OpportunityQueryInterpreter';

const interpretRequestSchema = z.object({
  request: z.string().trim().min(3, 'Describe what you’re looking for.').max(300),
  topics: z.array(z.string().max(60)).max(30).default([]),
});

/** Understands a plain-language keyword search ("terms people use when ready to book") as filters. */
export const POST = new ApiRoute({
  name: 'opportunities.interpret',
  auth: 'user',
  body: interpretRequestSchema,
  rateLimit: { limit: 20, windowMs: 60_000 },
}).handle<{ clientId: string }>(async ({ params, body, supabase }) => {
  const clientId = ClientAccessGuard.parseClientId(params.clientId);
  await new ClientAccessGuard(supabase).requireMember(clientId);
  return new OpportunityQueryInterpreter(await new AiProviderResolver(supabase).forClient(clientId, 'research')).interpret(body.request, body.topics);
});
