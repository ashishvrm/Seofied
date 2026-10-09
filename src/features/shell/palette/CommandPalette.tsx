'use client';

import { useRouter } from 'next/navigation';
import { useState, type KeyboardEvent } from 'react';
import { BrandMark, Modal } from '@/components/ui';
import { routes } from '@/domain/navigation/routes';
import { SCREENS, isClientScreen } from '@/domain/navigation/screens';
import { useCopilot } from '@/features/copilot/CopilotProvider';
import { useTheme } from '@/lib/theme/ThemeProvider';
import { useWorkspace } from '../../workspace/WorkspaceProvider';
import { useShell } from '../ShellProvider';
import styles from './CommandPalette.module.scss';
import type { ClientSummary } from '@/domain/clients/client';

type PaletteEntry = { key: string; label: string; detail: string; run: () => void };

/** ⌘K: jump to a screen or client, change a preference, or ask Copilot anything. */
export function CommandPalette({ client }: { client: ClientSummary | null }) {
  const { isPaletteOpen, setPaletteOpen } = useShell();
  const close = () => setPaletteOpen(false);
  return (
    <Modal isOpen={isPaletteOpen} onClose={close} label="Search, jump or ask" placement="palette" width="md">
      <PaletteContent activeClient={client} onClose={close} />
    </Modal>
  );
}

function PaletteContent({ activeClient, onClose }: { activeClient: ClientSummary | null; onClose: () => void }) {
  const router = useRouter();
  const { clients } = useWorkspace();
  const { ask } = useCopilot();
  const { theme, toggleTheme } = useTheme();
  const [query, setQuery] = useState('');
  const search = query.trim().toLowerCase();
  const matches = (text: string) => !search || text.toLowerCase().includes(search);

  const go = (path: string) => {
    onClose();
    router.push(path);
  };

  const screenEntries: PaletteEntry[] = SCREENS.filter((screen) => matches(screen.searchLabel))
    .filter((screen) => !isClientScreen(screen.id) || activeClient)
    .map((screen) => ({
      key: screen.id,
      label: screen.searchLabel,
      detail: isClientScreen(screen.id) ? 'Client' : 'Workspace',
      run: () => go(routes.screen(screen.id, activeClient)),
    }));
  const clientEntries: PaletteEntry[] = search
    ? clients
        .filter((client) => matches(client.name))
        .map((client) => ({ key: client.id, label: client.name, detail: client.industry, run: () => go(routes.clientScreen(client, 'overview')) }))
    : [];
  const preferenceEntries: PaletteEntry[] = matches('dark mode light mode theme')
    ? [{ key: 'theme', label: theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode', detail: 'Preference', run: toggleTheme }]
    : [];

  const askOnEnter = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key === 'Enter' && query.trim()) ask(query);
  };

  return (
    <>
      <div className={styles.searchRow}>
        <BrandMark size="sm" />
        <input
          className={styles.input}
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          onKeyDown={askOnEnter}
          placeholder="Jump to a page, find a client, or ask a question"
          aria-label="Search, jump or ask"
          autoFocus
        />
        <kbd className={styles.escape}>esc</kbd>
      </div>
      <div className={styles.results}>
        {query.trim() ? (
          <button type="button" className={styles.askEntry} onClick={() => ask(query)}>
            <span>Ask Seofied: “{query.trim()}”</span>
            <span className={styles.enterHint}>↵</span>
          </button>
        ) : null}
        <EntrySection title="Go to" entries={[...screenEntries, ...preferenceEntries]} />
        <EntrySection title="Clients" entries={clientEntries} />
      </div>
    </>
  );
}

function EntrySection({ title, entries }: { title: string; entries: PaletteEntry[] }) {
  if (!entries.length) return null;
  return (
    <>
      <div className={styles.sectionTitle}>{title}</div>
      {entries.map((entry) => (
        <button key={entry.key} type="button" className={styles.entry} onClick={entry.run}>
          <span>{entry.label}</span>
          <span className={styles.entryDetail}>{entry.detail}</span>
        </button>
      ))}
    </>
  );
}
