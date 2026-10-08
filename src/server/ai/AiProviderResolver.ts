import 'server-only';
import { BUILT_IN_PROVIDER, type AiJob, type AiProviderKey } from '@/domain/ai/aiProviders';
import { logger, type Logger } from '@/server/logging';
import { SecretBox } from '@/server/security/SecretBox';
import type { ServerSupabase } from '@/server/supabase/createServerSupabase';
import type { AiTextGenerator } from './AiTextGenerator';
import { createAiTextGenerator, createProviderTextGenerator } from './createAiTextGenerator';

/** Binds a sealed provider key to its workspace and provider (see SecretBox). */
export function providerKeyContext(workspaceId: string, provider: AiProviderKey): string {
  return `ai-provider:${workspaceId}:${provider}`;
}

/**
 * Picks the text generator for a job, following the workspace's routing in Settings → AI
 * providers. A job routed to a provider that is switched off or has no usable key falls back to
 * Seofied's built-in AI (and says so in the logs) rather than failing the person's request.
 */
export class AiProviderResolver {
  constructor(
    private readonly supabase: ServerSupabase,
    private readonly log: Logger = logger.child('ai.routing'),
  ) {}

  async forClient(clientId: string, job: AiJob): Promise<AiTextGenerator> {
    const { data } = await this.supabase.from('clients').select('workspace_id').eq('id', clientId).maybeSingle();
    return data ? this.forWorkspace(data.workspace_id, job) : createAiTextGenerator();
  }

  /** For requests without a client (Copilot on the portfolio): the person's workspace. */
  async forUser(userId: string, job: AiJob): Promise<AiTextGenerator> {
    const { data } = await this.supabase.from('workspace_members').select('workspace_id').eq('user_id', userId).limit(1).maybeSingle();
    return data ? this.forWorkspace(data.workspace_id, job) : createAiTextGenerator();
  }

  async forWorkspace(workspaceId: string, job: AiJob): Promise<AiTextGenerator> {
    const { data: route } = await this.supabase.from('ai_job_routing').select('provider').eq('workspace_id', workspaceId).eq('job', job).maybeSingle();
    const provider = route?.provider ?? BUILT_IN_PROVIDER;
    if (provider === BUILT_IN_PROVIDER) return createAiTextGenerator();

    const { data: settings } = await this.supabase
      .from('ai_provider_settings')
      .select('enabled, encrypted_key, model')
      .eq('workspace_id', workspaceId)
      .eq('provider', provider)
      .maybeSingle();
    if (!settings?.enabled || !settings.encrypted_key) return this.fallBack(job, provider, 'switched off or has no key');
    if (!SecretBox.isConfigured) return this.fallBack(job, provider, 'SECRETS_ENCRYPTION_KEY is not set');

    try {
      const apiKey = SecretBox.fromConfig().open(settings.encrypted_key, providerKeyContext(workspaceId, provider));
      this.log.debug('Job routed', { job, provider });
      return createProviderTextGenerator(provider, apiKey, settings.model);
    } catch (error) {
      this.log.error('Stored AI provider key could not be opened', error, { job, provider });
      return this.fallBack(job, provider, 'the stored key could not be decrypted');
    }
  }

  private fallBack(job: AiJob, provider: AiProviderKey, reason: string): AiTextGenerator {
    this.log.warn('Job routed to an unavailable provider; using Seofied AI', { job, provider, reason });
    return createAiTextGenerator();
  }
}
