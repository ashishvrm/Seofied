import { z } from 'zod';
import { userSetting, workspaceSetting } from './SettingDefinition';

/** White label: the agency name shown on shared reports that aren't white-labelled for the client. */
export const brandingSetting = workspaceSetting('workspace.branding', z.object({ agencyName: z.string().trim().max(120) }), { agencyName: '' });

/** Notification sources (e.g. "Rankings agent") a person has muted in the bell. */
export const notificationPreferencesSetting = userSetting('notifications.preferences', z.object({ mutedSources: z.array(z.string().max(120)).max(100) }), {
  mutedSources: [],
});
