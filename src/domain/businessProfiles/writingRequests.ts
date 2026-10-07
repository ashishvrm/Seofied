import { z } from 'zod';
import { CALLS_TO_ACTION, POST_TYPES } from './businessPosts';
import { REPLY_TONES } from './reviews';

/** Everything the AI can write for a business profile, as one validated request shape. */
export const profileWritingRequestSchema = z.discriminatedUnion('kind', [
  z.object({ kind: z.literal('review_reply'), reviewId: z.uuid(), tone: z.enum(REPLY_TONES) }),
  z.object({
    kind: z.literal('post'),
    postType: z.enum(POST_TYPES),
    callToAction: z.enum(CALLS_TO_ACTION),
    locationId: z.uuid().nullable(),
    brief: z.string().trim().max(500).default(''),
  }),
  z.object({ kind: z.literal('description'), locationId: z.uuid() }),
  z.object({ kind: z.literal('answer'), questionId: z.uuid() }),
  z.object({ kind: z.literal('faqs'), locationId: z.uuid().nullable() }),
]);

export type ProfileWritingRequest = z.infer<typeof profileWritingRequestSchema>;

export const faqDraftSchema = z
  .array(z.object({ question: z.string().min(3).max(500), answer: z.string().min(3).max(1500) }))
  .min(1)
  .max(8);

export type FaqDraft = z.infer<typeof faqDraftSchema>[number];

export type ProfileWritingResult = { kind: 'text'; text: string } | { kind: 'faqs'; faqs: FaqDraft[] };
