import 'server-only';
import type { z } from 'zod';
import { UpstreamError } from '@/server/http/ApiError';

const CODE_FENCE = /^```(?:json)?\s*|\s*```$/g;

/**
 * Reads a model's JSON answer and validates it. `subject` names what was asked for in the
 * error people see ("a brief", "suggestions").
 */
export function parseAiJson<TSchema extends z.ZodType>(text: string, schema: TSchema, subject: string): z.infer<TSchema> {
  let json: unknown;
  try {
    json = JSON.parse(text.trim().replace(CODE_FENCE, ''));
  } catch (error) {
    throw new UpstreamError(`The AI returned ${subject} we couldn’t read. Please try again.`, error);
  }
  const parsed = schema.safeParse(json);
  if (!parsed.success) throw new UpstreamError(`The AI returned ${subject} we couldn’t use. Please try again.`, parsed.error);
  return parsed.data;
}
