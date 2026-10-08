import { adSamples } from './adSamples';
import { aiAnswerSamples } from './aiAnswerSamples';
import { analyticsSamples } from './analyticsSamples';
import { businessProfileSamples } from './businessProfileSamples';
import { citationSamples } from './citationSamples';
import type { DatasetSample } from './AnalyticsDatasetSeed';
import { linkSamples } from './linkSamples';
import { localSamples } from './localSamples';
import { opportunitySamples } from './opportunitySamples';
import { overviewSamples } from './overviewSamples';
import { pageSamples } from './pageSamples';
import { rankingSamples } from './rankingSamples';
import { siteHealthSamples } from './siteHealthSamples';
import { visibilitySamples } from './visibilitySamples';

/**
 * Every analytics snapshot in the sample workspace, converted from the prototype and validated
 * against the app's dataset schemas. Each feature contributes its own module.
 */
export const SAMPLE_DATASETS: DatasetSample[] = [
  ...visibilitySamples(),
  ...overviewSamples(),
  ...siteHealthSamples(),
  ...pageSamples(),
  ...rankingSamples(),
  ...opportunitySamples(),
  ...aiAnswerSamples(),
  ...linkSamples(),
  ...adSamples(),
  ...localSamples(),
  ...citationSamples(),
  ...businessProfileSamples(),
  ...analyticsSamples(),
];
