import { z } from 'zod';
import { clientSetting } from '@/domain/settings/SettingDefinition';
import { DEFAULT_KEYWORD_LIMIT } from './trackedKeyword';

/** How many keywords this client may track; raised from Settings → Plan & usage. */
export const keywordLimitSetting = clientSetting('rankings.keywordLimit', z.number().int().positive(), DEFAULT_KEYWORD_LIMIT);
