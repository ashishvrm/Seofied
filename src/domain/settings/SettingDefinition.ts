import type { z } from 'zod';

export type SettingScope = 'client' | 'workspace' | 'user';

/**
 * A small saved preference or piece of UI state (stored as JSON in client_settings,
 * workspace_settings or user_settings). The schema validates what is read; the default applies
 * when nothing has been saved yet or the saved value no longer matches the schema.
 */
export class SettingDefinition<TSchema extends z.ZodType = z.ZodType> {
  constructor(
    readonly scope: SettingScope,
    readonly key: string,
    readonly schema: TSchema,
    readonly defaultValue: z.infer<TSchema>,
  ) {}

  read(stored: unknown): z.infer<TSchema> {
    const parsed = this.schema.safeParse(stored);
    return parsed.success ? parsed.data : this.defaultValue;
  }
}

export type SettingValue<TDefinition> = TDefinition extends SettingDefinition<infer TSchema> ? z.infer<TSchema> : never;

export function clientSetting<TSchema extends z.ZodType>(key: string, schema: TSchema, defaultValue: z.infer<TSchema>) {
  return new SettingDefinition('client', key, schema, defaultValue);
}

export function workspaceSetting<TSchema extends z.ZodType>(key: string, schema: TSchema, defaultValue: z.infer<TSchema>) {
  return new SettingDefinition('workspace', key, schema, defaultValue);
}

export function userSetting<TSchema extends z.ZodType>(key: string, schema: TSchema, defaultValue: z.infer<TSchema>) {
  return new SettingDefinition('user', key, schema, defaultValue);
}
