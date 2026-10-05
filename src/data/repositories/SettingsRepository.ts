import type { SettingDefinition, SettingValue } from '@/domain/settings/SettingDefinition';
import type { Json } from '@/lib/supabase/database.types';
import { SupabaseRepository } from './SupabaseRepository';

/** Reads and writes typed settings for a client, a workspace or the signed-in person. */
export class SettingsRepository extends SupabaseRepository {
  async load<TDefinition extends SettingDefinition>(definition: TDefinition, ownerId: string): Promise<SettingValue<TDefinition>> {
    const operation = `Read setting ${definition.key}`;
    const row = await this.optional(operation, this.selectRow(definition, ownerId));
    return definition.read(row?.value) as SettingValue<TDefinition>;
  }

  async save<TDefinition extends SettingDefinition>(definition: TDefinition, ownerId: string, value: SettingValue<TDefinition>): Promise<void> {
    const operation = `Save setting ${definition.key}`;
    const json = definition.schema.parse(value) as Json;
    const updatedAt = new Date().toISOString();
    if (definition.scope === 'client') {
      await this.execute(
        operation,
        this.supabase.from('client_settings').upsert({ client_id: ownerId, key: definition.key, value: json, updated_at: updatedAt }),
      );
    } else if (definition.scope === 'workspace') {
      await this.execute(
        operation,
        this.supabase.from('workspace_settings').upsert({ workspace_id: ownerId, key: definition.key, value: json, updated_at: updatedAt }),
      );
    } else {
      await this.execute(operation, this.supabase.from('user_settings').upsert({ user_id: ownerId, key: definition.key, value: json, updated_at: updatedAt }));
    }
  }

  private selectRow(definition: SettingDefinition, ownerId: string) {
    if (definition.scope === 'client')
      return this.supabase.from('client_settings').select('value').eq('client_id', ownerId).eq('key', definition.key).maybeSingle();
    if (definition.scope === 'workspace')
      return this.supabase.from('workspace_settings').select('value').eq('workspace_id', ownerId).eq('key', definition.key).maybeSingle();
    return this.supabase.from('user_settings').select('value').eq('user_id', ownerId).eq('key', definition.key).maybeSingle();
  }
}
