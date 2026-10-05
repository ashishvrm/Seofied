import { z } from 'zod';
import { ServerConfig } from '@/server/config/ServerConfig';
import { SampleDatasetLoader } from '@/server/dev/SampleDatasetLoader';
import { NotFoundError } from '@/server/http/ApiError';
import { ApiRoute } from '@/server/http/ApiRoute';

const loadRequestSchema = z.object({ keyPrefix: z.string().trim().max(60).optional() });

/** Development only (404 in production): loads the seed's sample datasets for the signed-in editor. */
export const POST = new ApiRoute({
  name: 'dev.sampleDatasets',
  auth: 'user',
  body: loadRequestSchema,
  rateLimit: { limit: 10, windowMs: 60_000 },
}).handle(async ({ body, supabase, log }) => {
  if (ServerConfig.isProduction) throw new NotFoundError();
  return new SampleDatasetLoader(supabase, log).loadClientDatasets(body.keyPrefix);
});
