import { z } from 'zod';

/** Search result features a keyword's results page can show besides the ten blue links. */
export const SERP_FEATURES = [
  'ai_overview',
  'featured_snippet',
  'local_pack',
  'people_also_ask',
  'sitelinks',
  'reviews',
  'video',
  'images',
  'top_stories',
  'shopping',
] as const;
export type SerpFeature = (typeof SERP_FEATURES)[number];

export const SERP_FEATURE_LABELS: Record<SerpFeature, string> = {
  ai_overview: 'AI Overview',
  featured_snippet: 'Featured snippet',
  local_pack: 'Local pack',
  people_also_ask: 'People also ask',
  sitelinks: 'Sitelinks',
  reviews: 'Review stars',
  video: 'Videos',
  images: 'Images',
  top_stories: 'Top stories',
  shopping: 'Shopping',
};

/** A feature on the keyword's results page, and whether the client appears in it. */
export const serpFeatureEntrySchema = z.object({ feature: z.enum(SERP_FEATURES), owned: z.boolean() });
export type SerpFeatureEntry = z.infer<typeof serpFeatureEntrySchema>;

/** "Featured snippet (you're in it)" / "Featured snippet (on the page, you're not in it)". */
export function serpFeatureDescription(entry: SerpFeatureEntry): string {
  return `${SERP_FEATURE_LABELS[entry.feature]} — ${entry.owned ? 'you appear in it' : 'on the results page; you don’t appear in it yet'}`;
}
