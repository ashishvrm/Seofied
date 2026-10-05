import { z } from 'zod';
import { clientSetting } from '@/domain/settings/SettingDefinition';

/** Email the team when a monitored link is lost or changed. */
export const linkMonitorAlertsSetting = clientSetting('links.monitorAlerts', z.boolean(), true);

/** Domains queued for the next disavow file. */
export const disavowQueueSetting = clientSetting('links.disavowQueue', z.array(z.string().max(253)).max(5000), []);

const disavowFileRecordSchema = z.object({
  generatedAt: z.string(),
  generatedBy: z.string(),
  domains: z.array(z.string()),
});

export type DisavowFileRecord = z.infer<typeof disavowFileRecordSchema>;

/** Every disavow file generated for the client, newest first. */
export const disavowHistorySetting = clientSetting('links.disavowHistory', z.array(disavowFileRecordSchema).max(100), []);
