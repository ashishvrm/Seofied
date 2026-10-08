import { z } from 'zod';
import { AiProviderResolver } from '@/server/ai/AiProviderResolver';
import { CopilotContextLoader } from '@/server/copilot/CopilotContextLoader';
import { CopilotService } from '@/server/copilot/CopilotService';
import { ApiRoute } from '@/server/http/ApiRoute';

const askCopilotSchema = z.object({
  question: z.string().trim().min(1, 'Ask a question.').max(2000),
  clientId: z.uuid().optional(),
  page: z.string().trim().max(80).default('Home'),
  history: z
    .array(z.object({ role: z.enum(['user', 'assistant']), text: z.string().max(4000) }))
    .max(20)
    .default([]),
});

/** Copilot: answers a question about the current client, grounded in that client's data. */
export const POST = new ApiRoute({
  name: 'copilot.ask',
  auth: 'user',
  body: askCopilotSchema,
  rateLimit: { limit: 20, windowMs: 60_000 },
}).handle(async ({ body, user, supabase }) => {
  const resolver = new AiProviderResolver(supabase);
  const generator = body.clientId ? await resolver.forClient(body.clientId, 'copilot') : await resolver.forUser(user.id, 'copilot');
  const copilot = new CopilotService(generator, new CopilotContextLoader(supabase));
  return copilot.answer({
    question: body.question,
    clientId: body.clientId,
    pageTitle: body.page,
    history: body.history,
  });
});
