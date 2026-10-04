import 'server-only';
import type { AiMessage, AiTextGenerator } from '@/server/ai/AiTextGenerator';
import type { CopilotContextLoader } from './CopilotContextLoader';

const MAX_HISTORY_MESSAGES = 6;
const ANSWER_WORD_LIMIT = 110;

export type CopilotQuestion = {
  question: string;
  clientId?: string;
  pageTitle: string;
  history: AiMessage[];
};

export type CopilotAnswer = { answer: string; model: string };

/** Answers questions about a client project, grounded in that project's own data. */
export class CopilotService {
  constructor(
    private readonly generator: AiTextGenerator,
    private readonly contextLoader: CopilotContextLoader,
  ) {}

  async answer(input: CopilotQuestion): Promise<CopilotAnswer> {
    const grounding = input.clientId ? await this.contextLoader.load(input.clientId) : null;
    const generation = await this.generator.generate({
      systemInstruction: this.buildSystemInstruction(input.pageTitle, grounding?.clientName, grounding?.projectDataJson),
      messages: [...input.history.slice(-MAX_HISTORY_MESSAGES), { role: 'user', text: input.question }],
      temperature: 0.4,
    });
    return { answer: generation.text, model: generation.model };
  }

  private buildSystemInstruction(pageTitle: string, clientName?: string, projectDataJson?: string): string {
    return [
      'You are Seofied Copilot, an AI analyst inside an enterprise SEO platform.',
      'Speak plainly, like a helpful senior strategist; avoid jargon or explain it.',
      clientName ? 'Answer only about this client project, using the project data provided.' : 'Answer about the workspace’s clients in general terms.',
      `Reply in under ${ANSWER_WORD_LIMIT} words, plain text, no markdown headers, with concrete numbers from the data.`,
      'If the data does not contain the answer, say so instead of guessing.',
      '',
      `Project: ${clientName ?? 'all clients'}. Current page: ${pageTitle}.`,
      projectDataJson ? `Project data (JSON): ${projectDataJson}` : '',
    ].join('\n');
  }
}
