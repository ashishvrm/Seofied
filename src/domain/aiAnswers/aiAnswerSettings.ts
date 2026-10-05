import { z } from 'zod';
import { clientSetting } from '@/domain/settings/SettingDefinition';

/** Questions added in Seofied that the AI-answer tracker will start asking on its next run. */
export const pendingQuestionsSetting = clientSetting('aiAnswers.pendingQuestions', z.array(z.string().max(300)).max(250), []);

/** AI crawlers whose access fix has been handed to the developers (until the next crawl confirms it). */
export const requestedCrawlerFixesSetting = clientSetting('aiAnswers.requestedCrawlerFixes', z.array(z.string()), []);

/** When an llms.txt was last generated and handed to developers to publish. */
export const llmsTxtGeneratedAtSetting = clientSetting('aiAnswers.llmsTxtGeneratedAt', z.string().nullable(), null);
