import { z } from 'zod';
import { SOCIAL_NETWORKS } from './socialNetworks';
import { SOCIAL_POST_STATUSES } from './socialPost';

/** What a client sees when they open a post's review link. */
export const socialReviewSchema = z.object({
  clientName: z.string(),
  agencyName: z.string(),
  title: z.string(),
  status: z.enum(SOCIAL_POST_STATUSES),
  scheduledAt: z.string().nullable(),
  reviewNote: z.string(),
  reviewedBy: z.string(),
  expiresAt: z.string(),
  targets: z.array(
    z.object({
      network: z.enum(SOCIAL_NETWORKS),
      accountName: z.string(),
      pictureUrl: z.string(),
      body: z.string(),
      linkUrl: z.string(),
      imageUrl: z.string(),
    }),
  ),
});

export type SocialReview = z.infer<typeof socialReviewSchema>;
export type ReviewDecision = 'approve' | 'request_changes';
