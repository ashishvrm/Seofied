import { toPaletteColor, type WorkspaceNotification } from '@/domain/notifications/notification';
import { SupabaseRepository } from './SupabaseRepository';

const RECENT_NOTIFICATION_LIMIT = 20;

/** Workspace notifications with the signed-in person's read state. */
export class NotificationRepository extends SupabaseRepository {
  async listRecent(workspaceId: string, userId: string): Promise<WorkspaceNotification[]> {
    const [notifications, reads] = await Promise.all([
      this.required(
        'List notifications',
        this.supabase
          .from('notifications')
          .select('id, client_id, title, source_label, target_screen, accent, created_at')
          .eq('workspace_id', workspaceId)
          .order('created_at', { ascending: false })
          .limit(RECENT_NOTIFICATION_LIMIT),
      ),
      this.required('List notification reads', this.supabase.from('notification_reads').select('notification_id').eq('user_id', userId)),
    ]);
    const readIds = new Set(reads.map((read) => read.notification_id));
    return notifications.map((row) => ({
      id: row.id,
      clientId: row.client_id,
      title: row.title,
      sourceLabel: row.source_label,
      targetScreen: row.target_screen,
      accent: toPaletteColor(row.accent),
      createdAt: row.created_at,
      isRead: readIds.has(row.id),
    }));
  }

  async markRead(userId: string, notificationIds: string[]): Promise<void> {
    if (!notificationIds.length) return;
    await this.execute(
      'Mark notifications read',
      this.supabase.from('notification_reads').upsert(
        notificationIds.map((notificationId) => ({ notification_id: notificationId, user_id: userId })),
        { onConflict: 'notification_id,user_id', ignoreDuplicates: true },
      ),
    );
  }
}
