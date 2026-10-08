import 'server-only';
import { AI_PROVIDERS, aiProvider, apiKeyHint, type AiProviderKey } from '@/domain/ai/aiProviders';
import { providerKeyContext } from '@/server/ai/AiProviderResolver';
import { createProviderTextGenerator } from '@/server/ai/createAiTextGenerator';
import { BadRequestError, NotFoundError, UpstreamError } from '@/server/http/ApiError';
import type { Logger } from '@/server/logging';
import { SecretBox } from '@/server/security/SecretBox';
import type { ServerSupabase } from '@/server/supabase/createServerSupabase';

export type AiProviderChange = {
  /** A new key, or null to remove the stored one. Left out: the key is unchanged. */
  apiKey?: string | null;
  enabled?: boolean;
  model?: string;
};

/**
 * Saves a workspace's AI provider settings. Keys are encrypted here, on the server, before they
 * reach the database, and are never sent back to a browser: lists only show the last 4 characters.
 */
export class AiProviderSettingsService {
  constructor(
    private readonly supabase: ServerSupabase,
    private readonly log: Logger,
  ) {}

  /** Validates a [provider] route segment. */
  static parseProvider(value: string): AiProviderKey {
    const provider = AI_PROVIDERS.find((candidate) => candidate.key === value);
    if (!provider) throw new NotFoundError('Unknown AI provider.');
    return provider.key;
  }

  async save(workspaceId: string, provider: AiProviderKey, change: AiProviderChange): Promise<void> {
    const definition = aiProvider(provider);
    if (!definition.selfServe) throw new BadRequestError(`${definition.label} is set up with Seofied’s team, not with an API key.`);

    const keyFields =
      change.apiKey === undefined
        ? {}
        : change.apiKey === null
          ? { encrypted_key: null, key_hint: '' }
          : {
              encrypted_key: SecretBox.fromConfig().seal(change.apiKey.trim(), providerKeyContext(workspaceId, provider)),
              key_hint: apiKeyHint(change.apiKey),
            };
    const removingKey = change.apiKey === null;
    const { error } = await this.supabase.from('ai_provider_settings').upsert(
      {
        workspace_id: workspaceId,
        provider,
        ...keyFields,
        ...(change.model === undefined ? {} : { model: change.model.trim() }),
        // A provider without a key can't run anything, so removing the key also switches it off.
        ...(removingKey ? { enabled: false } : change.enabled === undefined ? {} : { enabled: change.enabled }),
      },
      { onConflict: 'workspace_id,provider' },
    );
    if (error) throw new UpstreamError('We couldn’t save the AI provider settings.', error);
    // Jobs never stay routed to a provider that can't run them.
    if (removingKey || change.enabled === false) await this.routeJobsToBuiltIn(workspaceId, provider);
    this.log.info('AI provider settings saved', { provider, keyChanged: change.apiKey !== undefined, enabled: change.enabled });
  }

  /** Sends a tiny prompt with the given (or stored) key so an admin knows it works before routing jobs to it. */
  async test(
    workspaceId: string,
    provider: AiProviderKey,
    candidateKey: string | undefined,
    model: string | undefined,
  ): Promise<{ model: string; durationMs: number }> {
    const apiKey = candidateKey?.trim() || (await this.storedKey(workspaceId, provider));
    const generator = createProviderTextGenerator(provider, apiKey, model?.trim() ?? '');
    const generation = await generator.generate({
      systemInstruction: 'You are a connectivity check. Reply with the single word OK.',
      messages: [{ role: 'user', text: 'Reply with OK.' }],
      maxOutputTokens: 16,
      timeoutMs: 20_000,
    });
    this.log.info('AI provider key tested', { provider, model: generation.model, durationMs: generation.durationMs });
    return { model: generation.model, durationMs: generation.durationMs };
  }

  private async storedKey(workspaceId: string, provider: AiProviderKey): Promise<string> {
    const { data } = await this.supabase
      .from('ai_provider_settings')
      .select('encrypted_key')
      .eq('workspace_id', workspaceId)
      .eq('provider', provider)
      .maybeSingle();
    if (!data?.encrypted_key) throw new BadRequestError('Add a key first.');
    return SecretBox.fromConfig().open(data.encrypted_key, providerKeyContext(workspaceId, provider));
  }

  private async routeJobsToBuiltIn(workspaceId: string, provider: AiProviderKey): Promise<void> {
    const { error } = await this.supabase.from('ai_job_routing').update({ provider: 'seofied' }).eq('workspace_id', workspaceId).eq('provider', provider);
    if (error) this.log.warn('Jobs could not be moved back to Seofied AI', { provider, reason: error.message });
  }
}
