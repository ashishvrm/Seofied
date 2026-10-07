import { z } from 'zod';
import { clientSetting } from '../settings/SettingDefinition';

export const DEFAULT_LOCATION_LIMIT = 25;

/** How many locations the client's plan covers for listings and citations. */
export const locationLimitSetting = clientSetting('citations.locationLimit', z.number().int().positive(), DEFAULT_LOCATION_LIMIT);
