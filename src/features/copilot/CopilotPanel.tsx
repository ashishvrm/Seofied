'use client';

import { useEffect, useRef, useState, type FormEvent, type KeyboardEvent } from 'react';
import { Accent, BrandMark } from '@/components/ui';
import { screenDefinition, type AppScreen } from '@/domain/navigation/screens';
import { classNames } from '@/lib/ui/classNames';
import { useShell } from '../shell/ShellProvider';
import styles from './CopilotPanel.module.scss';
import { useCopilot } from './CopilotProvider';

type CopilotPanelProps = { screen: AppScreen; subjectName: string; contextLabel: string };

/** The Copilot side panel: suggested questions, the conversation and the question box. */
export function CopilotPanel({ screen, subjectName, contextLabel }: CopilotPanelProps) {
  const { isCopilotOpen, setCopilotOpen } = useShell();
  const { messages, isThinking, ask, clear } = useCopilot();
  const [draft, setDraft] = useState('');
  const threadRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const thread = threadRef.current;
    if (thread) thread.scrollTop = thread.scrollHeight;
  }, [messages, isThinking, isCopilotOpen]);

  if (!isCopilotOpen) return null;

  const submit = (event?: FormEvent) => {
    event?.preventDefault();
    if (!draft.trim()) return;
    ask(draft);
    setDraft('');
  };

  const submitOnEnter = (event: KeyboardEvent<HTMLTextAreaElement>) => {
    if (event.key === 'Enter' && !event.shiftKey) {
      event.preventDefault();
      submit();
    }
  };

  return (
    <aside className={styles.dock} aria-label="Copilot">
      <div className={styles.panel}>
        <header className={styles.header}>
          <BrandMark />
          <div className={styles.headerText}>
            <span className={styles.title}>Copilot</span>
            <span className={styles.context}>{contextLabel}</span>
          </div>
          <button type="button" className={styles.clear} onClick={clear}>
            Clear
          </button>
          <button type="button" className={styles.close} onClick={() => setCopilotOpen(false)} aria-label="Close Copilot">
            ×
          </button>
        </header>

        <div className={styles.thread} ref={threadRef} aria-live="polite">
          {messages.length === 0 ? (
            <>
              <p className={styles.introTitle}>
                Ask about <Accent>{subjectName}</Accent>
              </p>
              <p className={styles.introText}>Answers use only this project’s rankings, crawls, AI-answer tracking and connected Search Console data.</p>
            </>
          ) : null}
          {messages.map((message) => (
            <p key={message.id} className={classNames(styles.message, styles[message.role], message.isError && styles.error)}>
              {message.text}
            </p>
          ))}
          {isThinking ? <p className={classNames(styles.message, styles.thinking)}>Looking at the data…</p> : null}
        </div>

        <div className={styles.suggestions}>
          {screenDefinition(screen).copilotSuggestions.map((suggestion) => (
            <button key={suggestion} type="button" className={styles.suggestion} onClick={() => ask(suggestion)} disabled={isThinking}>
              {suggestion}
            </button>
          ))}
        </div>

        <form className={styles.composer} onSubmit={submit}>
          <textarea
            className={styles.input}
            value={draft}
            onChange={(event) => setDraft(event.target.value)}
            onKeyDown={submitOnEnter}
            placeholder="Ask in plain language…"
            rows={2}
            aria-label="Ask Copilot"
          />
          <button type="submit" className={styles.send} aria-label="Send" disabled={isThinking || !draft.trim()}>
            ↑
          </button>
        </form>
      </div>
    </aside>
  );
}
