import 'server-only';
import { ServerConfig } from '@/server/config/ServerConfig';
import { NotConfiguredError } from '@/server/http/ApiError';
import { logger } from '@/server/logging';
import type { AiTextGenerator } from './AiTextGenerator';
import { GeminiTextGenerator } from './GeminiTextGenerator';

/** The workspace's text generator. Gemini is the platform default provider. */
export function createAiTextGenerator(): AiTextGenerator {
  const apiKey = ServerConfig.geminiApiKey;
  if (!apiKey) throw new NotConfiguredError('AI features are not configured on this server (GEMINI_API_KEY is missing).');
  return new GeminiTextGenerator(apiKey, [ServerConfig.geminiModel, ServerConfig.geminiFallbackModel], logger.child('ai.gemini'));
}
