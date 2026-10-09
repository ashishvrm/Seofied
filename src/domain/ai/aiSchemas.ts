import { z } from 'zod';

/**
 * Helpers for validating model answers. Models don't count precisely, so over-long text is
 * shortened and over-long lists are cut rather than failing the whole answer; genuinely wrong
 * shapes (missing fields, wrong types) still fail.
 */

/** Text of at least `minimum` characters, shortened with an ellipsis past `maximum`. */
export const aiText = (maximum: number, minimum = 2, tooShortMessage?: string) =>
  z
    .string()
    .trim()
    .min(minimum, tooShortMessage)
    .transform((text) => (text.length > maximum ? `${text.slice(0, maximum - 1).trimEnd()}…` : text));

/** At least `minimum` items; anything past `limit` is dropped. */
export const aiList = <TItem extends z.ZodType>(item: TItem, minimum: number, limit: number) =>
  z
    .array(item)
    .min(minimum)
    .transform((items) => items.slice(0, limit));
