import type { Database } from '@/lib/supabase/database.types';

export type AiProviderKey = Database['public']['Enums']['ai_provider'];
export type AiJob = Database['public']['Enums']['ai_job'];

export type AiProviderDefinition = {
  key: AiProviderKey;
  label: string;
  description: string;
  /** Used when the workspace hasn't chosen a model. */
  defaultModel: string;
  /** What a key from this provider starts with, as a hint in the key field. */
  keyPlaceholder: string;
  /** Where an admin creates a key. */
  keyUrl: string;
  /**
   * Whether Seofied can call this provider with just an API key. Azure and Bedrock also need a
   * deployment or region and signed requests, so they are set up with Seofied's team instead.
   */
  selfServe: boolean;
};

/** Seofied's built-in AI: always available, no key needed. */
export const BUILT_IN_PROVIDER: AiProviderKey = 'seofied';

export const AI_PROVIDERS: readonly AiProviderDefinition[] = [
  {
    key: 'seofied',
    label: 'Seofied AI',
    description: 'Built in and included in your plan. No key needed.',
    defaultModel: '',
    keyPlaceholder: '',
    keyUrl: '',
    selfServe: true,
  },
  {
    key: 'claude',
    label: 'Anthropic Claude',
    description: 'Strong at long-form writing and careful reasoning.',
    defaultModel: 'claude-sonnet-5-5',
    keyPlaceholder: 'sk-ant-…',
    keyUrl: 'https://console.anthropic.com/settings/keys',
    selfServe: true,
  },
  {
    key: 'openai',
    label: 'OpenAI',
    description: 'General-purpose GPT models.',
    defaultModel: 'gpt-5-mini',
    keyPlaceholder: 'sk-…',
    keyUrl: 'https://platform.openai.com/api-keys',
    selfServe: true,
  },
  {
    key: 'gemini',
    label: 'Google Gemini',
    description: 'Fast and inexpensive; use your own Google AI Studio quota.',
    defaultModel: 'gemini-flash-latest',
    keyPlaceholder: 'AIza…',
    keyUrl: 'https://aistudio.google.com/apikey',
    selfServe: true,
  },
  {
    key: 'perplexity',
    label: 'Perplexity',
    description: 'Answers grounded in live web search. Good for research.',
    defaultModel: 'sonar-pro',
    keyPlaceholder: 'pplx-…',
    keyUrl: 'https://www.perplexity.ai/settings/api',
    selfServe: true,
  },
  {
    key: 'mistral',
    label: 'Mistral',
    description: 'European-hosted models.',
    defaultModel: 'mistral-large-latest',
    keyPlaceholder: '',
    keyUrl: 'https://console.mistral.ai/api-keys',
    selfServe: true,
  },
  {
    key: 'azure',
    label: 'Azure OpenAI',
    description: 'Your own Azure deployment, for data residency requirements.',
    defaultModel: '',
    keyPlaceholder: '',
    keyUrl: '',
    selfServe: false,
  },
  {
    key: 'bedrock',
    label: 'AWS Bedrock',
    description: 'Models inside your AWS account.',
    defaultModel: '',
    keyPlaceholder: '',
    keyUrl: '',
    selfServe: false,
  },
];

const PROVIDER_BY_KEY = new Map(AI_PROVIDERS.map((provider) => [provider.key, provider]));

export function aiProvider(key: AiProviderKey): AiProviderDefinition {
  const provider = PROVIDER_BY_KEY.get(key);
  if (!provider) throw new Error(`Unknown AI provider "${key}"`);
  return provider;
}

export const AI_JOBS: readonly { key: AiJob; label: string; description: string }[] = [
  { key: 'copilot', label: 'Copilot', description: 'Answers questions about a client’s data.' },
  { key: 'research', label: 'Research', description: 'Keyword ideas, topic research and opportunity search.' },
  { key: 'writing', label: 'Writing', description: 'Briefs, outlines, drafts and editing help.' },
  { key: 'replies', label: 'Replies', description: 'Review replies, posts and outreach follow-ups.' },
  { key: 'narratives', label: 'Report summaries', description: 'The written summary in client reports.' },
  { key: 'agents', label: 'Agents', description: 'Work the agents do on their own.' },
];

/** Shown in lists instead of the key: "sk-ant-…a1b2". */
export function apiKeyHint(apiKey: string): string {
  return apiKey.trim().slice(-4);
}

/** Model names are short identifiers such as "claude-sonnet-5-5" or "models/gemini-pro". */
export const MODEL_NAME_PATTERN = /^[A-Za-z0-9._:/-]{0,80}$/;
