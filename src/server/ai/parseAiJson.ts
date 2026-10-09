import 'server-only';
import type { z } from 'zod';
import { UpstreamError } from '@/server/http/ApiError';

const CODE_FENCE = /^```(?:json)?\s*|\s*```$/g;
const TRAILING_COMMA = /,(\s*[}\]])/g;

/**
 * Reads a model's JSON answer and validates it. `subject` names what was asked for in the
 * error people see ("a brief", "suggestions"). Smaller fallback models sometimes wrap the JSON in
 * prose or leave trailing commas; those are repaired before giving up.
 */
export function parseAiJson<TSchema extends z.ZodType>(text: string, schema: TSchema, subject: string): z.infer<TSchema> {
  const json = readJson(text);
  if (json === undefined)
    throw new UpstreamError(`The AI returned ${subject} we couldn’t read. Please try again.`, new Error(`Unparseable AI output (${text.length} characters)`));
  const parsed = schema.safeParse(json);
  if (!parsed.success) throw new UpstreamError(`The AI returned ${subject} we couldn’t use. Please try again.`, parsed.error);
  return parsed.data;
}

/** The JSON value in the text, or undefined when it can't be read even after repair. */
function readJson(text: string): unknown {
  const unfenced = text.trim().replace(CODE_FENCE, '');
  for (const candidate of [unfenced, repaired(unfenced)]) {
    try {
      return JSON.parse(candidate);
    } catch {
      // Try the next, more forgiving reading.
    }
  }
  return undefined;
}

/** Keeps only the outermost object or array and drops trailing commas. */
function repaired(text: string): string {
  const start = text.search(/[[{]/);
  const end = Math.max(text.lastIndexOf('}'), text.lastIndexOf(']'));
  const body = start >= 0 && end > start ? text.slice(start, end + 1) : text;
  return body.replace(TRAILING_COMMA, '$1');
}
