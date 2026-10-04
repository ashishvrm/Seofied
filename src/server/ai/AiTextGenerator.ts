export type AiMessageRole = 'user' | 'assistant';

export type AiMessage = { role: AiMessageRole; text: string };

export type AiGenerationRequest = {
  /** Who the model is and the rules it must follow. */
  systemInstruction: string;
  /** Conversation so far; the last message is the one being answered. */
  messages: AiMessage[];
  temperature?: number;
  maxOutputTokens?: number;
  /** "json" asks the model for a JSON document instead of prose. */
  responseFormat?: 'text' | 'json';
};

export type AiGeneration = {
  text: string;
  model: string;
  inputTokens?: number;
  outputTokens?: number;
  durationMs: number;
};

/** A large language model that turns a prompt into text. Implemented per provider. */
export interface AiTextGenerator {
  readonly providerName: string;
  generate(request: AiGenerationRequest): Promise<AiGeneration>;
}
