import { z } from 'zod';
import { createAiTextGenerator } from '@/server/ai/createAiTextGenerator';
import { CopilotContextLoader } from '@/server/copilot/CopilotContextLoader';
import { CopilotService } from '@/server/copilot/CopilotService';
import { ApiRoute } from '@/server/http/ApiRoute';

const askCopilotSchema = z.object({
  question: z.string().trim().min(1, 'Ask a question.').max(2000),
  clientId: z.uuid().optional(),
  page: z.string().trim().max(80).default('Home'),
  history: z
    .array(z.object({ role: z.enum(['user', 'ai']), text: z.string().max(4000) }))
    .max(20)
    .default([]),
});

/** Copilot: answers a question about the current client, grounded in that client's data. */
export const POST = new ApiRoute({
  name: 'copilot.ask',
  auth: 'user',
  body: askCopilotSchema,
  rateLimit: { limit: 20, windowMs: 60_000 },
}).handle(async ({ body, supabase }) => {
  const copilot = new CopilotService(createAiTextGenerator(), new CopilotContextLoader(supabase));
  return copilot.answer({
    question: body.question,
    clientId: body.clientId,
    pageTitle: body.page,
    history: body.history.map((message) => ({ role: message.role === 'ai' ? 'assistant' : 'user', text: message.text })),
  });
});
