import { z } from 'zod';
import { clientSetting } from '@/domain/settings/SettingDefinition';

/** Keys of the "Do next" recommendations the team has marked done for this client. */
export const completedRecommendationsSetting = clientSetting('overview.completedRecommendations', z.array(z.string()), []);
