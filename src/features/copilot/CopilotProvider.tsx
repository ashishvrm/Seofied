'use client';

import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { screenDefinition, type AppScreen } from '@/domain/navigation/screens';
import { apiClient, ApiRequestError } from '@/lib/http/ApiClient';
import { useShell } from '../shell/ShellProvider';

export type CopilotMessage = { id: number; role: 'user' | 'assistant'; text: string; isError?: boolean };

type CopilotAnswer = { answer: string; model: string };

type CopilotContextValue = {
  messages: CopilotMessage[];
  isThinking: boolean;
  /** Opens the panel and asks a question. */
  ask: (question: string) => void;
  clear: () => void;
};

const CopilotContext = createContext<CopilotContextValue | null>(null);

const HISTORY_SENT_WITH_EACH_QUESTION = 6;

/**
 * The Copilot conversation for the current client and screen, answered by the AI on the server.
 * Render it with `key={clientId}` so switching clients starts a fresh conversation.
 */
export function CopilotProvider({ clientId, screen, children }: { clientId: string | null; screen: AppScreen; children: ReactNode }) {
  const { setCopilotOpen, setPaletteOpen } = useShell();
  const [messages, setMessages] = useState<CopilotMessage[]>([]);
  const [isThinking, setIsThinking] = useState(false);
  const nextMessageId = useRef(1);
  const messagesRef = useRef(messages);

  useEffect(() => {
    messagesRef.current = messages;
  }, [messages]);

  const append = useCallback((message: Omit<CopilotMessage, 'id'>) => {
    setMessages((current) => [...current, { ...message, id: nextMessageId.current++ }]);
  }, []);

  const ask = useCallback(
    (rawQuestion: string) => {
      const question = rawQuestion.trim();
      if (!question || isThinking) return;
      setPaletteOpen(false);
      setCopilotOpen(true);
      const history = messagesRef.current
        .filter((message) => !message.isError)
        .slice(-HISTORY_SENT_WITH_EACH_QUESTION)
        .map(({ role, text }) => ({ role, text }));
      append({ role: 'user', text: question });
      setIsThinking(true);
      apiClient
        .post<CopilotAnswer>('/api/copilot', { question, clientId: clientId ?? undefined, page: screenDefinition(screen).title, history })
        .then((response) => append({ role: 'assistant', text: response.answer }))
        .catch((error: unknown) =>
          append({ role: 'assistant', text: error instanceof ApiRequestError ? error.message : 'Copilot couldn’t answer just now.', isError: true }),
        )
        .finally(() => setIsThinking(false));
    },
    [append, clientId, isThinking, screen, setCopilotOpen, setPaletteOpen],
  );

  const value = useMemo(() => ({ messages, isThinking, ask, clear: () => setMessages([]) }), [ask, isThinking, messages]);
  return <CopilotContext.Provider value={value}>{children}</CopilotContext.Provider>;
}

export function useCopilot(): CopilotContextValue {
  const context = useContext(CopilotContext);
  if (!context) throw new Error('useCopilot must be used inside <CopilotProvider>.');
  return context;
}
