import 'server-only';
import { aiProvider, type AiProviderKey } from '@/domain/ai/aiProviders';
import { ServerConfig } from '@/server/config/ServerConfig';
import { NotConfiguredError } from '@/server/http/ApiError';
import { logger } from '@/server/logging';
import type { AiTextGenerator } from './AiTextGenerator';
import { AnthropicTextGenerator } from './AnthropicTextGenerator';
import { GeminiTextGenerator } from './GeminiTextGenerator';
import { CHAT_COMPLETIONS_DIALECTS, OpenAiCompatibleTextGenerator } from './OpenAiCompatibleTextGenerator';

/** Seofied's built-in AI (Gemini on the platform's key): used unless a workspace routes a job elsewhere. */
export function createAiTextGenerator(): AiTextGenerator {
  const apiKey = ServerConfig.geminiApiKey;
  if (!apiKey) throw new NotConfiguredError('AI features are not configured on this server (GEMINI_API_KEY is missing).');
  return new GeminiTextGenerator(apiKey, [ServerConfig.geminiModel, ServerConfig.geminiFallbackModel], logger.child('ai.gemini'));
}

/** A generator for a provider the workspace brought its own key for. */
export function createProviderTextGenerator(provider: AiProviderKey, apiKey: string, model: string): AiTextGenerator {
  const chosenModel = model || aiProvider(provider).defaultModel;
  const log = logger.child(`ai.${provider}`);
  switch (provider) {
    case 'claude':
      return new AnthropicTextGenerator(apiKey, chosenModel, log);
    case 'openai':
    case 'mistral':
    case 'perplexity':
      return new OpenAiCompatibleTextGenerator(CHAT_COMPLETIONS_DIALECTS[provider], apiKey, chosenModel, log);
    case 'gemini':
      return new GeminiTextGenerator(apiKey, [chosenModel], log);
    case 'seofied':
      return createAiTextGenerator();
    case 'azure':
    case 'bedrock':
      throw new NotConfiguredError(`${aiProvider(provider).label} is set up with Seofied’s team, not with an API key.`);
  }
}
