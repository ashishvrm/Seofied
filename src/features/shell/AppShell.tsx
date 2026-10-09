'use client';

import { useParams } from 'next/navigation';
import { useEffect, useRef, type ReactNode } from 'react';
import { Modal } from '@/components/ui';
import { screenDefinition } from '@/domain/navigation/screens';
import { CopilotPanel } from '@/features/copilot/CopilotPanel';
import { CopilotProvider } from '@/features/copilot/CopilotProvider';
import { ShareClientButton } from '@/features/sharing/ShareClientButton';
import { useWorkspace } from '../workspace/WorkspaceProvider';
import styles from './AppShell.module.scss';
import { CommandPalette } from './palette/CommandPalette';
import { useShell } from './ShellProvider';
import { Sidebar } from './sidebar/Sidebar';
import { TopBar } from './topbar/TopBar';
import { useCurrentScreen } from './useCurrentScreen';

/** The signed-in layout: sidebar, top bar, the current screen, Copilot and the command palette. */
export function AppShell({ children }: { children: ReactNode }) {
  const params = useParams<{ clientSlug?: string }>();
  const currentScreen = useCurrentScreen();
  const { session, clients } = useWorkspace();
  const { lastClientId, isNavigationOpen, setNavigationOpen } = useShell();
  const mainRef = useRef<HTMLElement>(null);

  const clientSlug = params.clientSlug ? decodeURIComponent(params.clientSlug) : null;
  const activeClient = clients.find((client) => client.slug === clientSlug) ?? null;
  // On workspace pages the sidebar still links to the client the person last worked on.
  const navigationClient = activeClient ?? clients.find((client) => client.id === lastClientId) ?? clients[0] ?? null;
  const subjectName = activeClient?.name ?? session.membership.workspaceName;

  useEffect(() => {
    mainRef.current?.scrollTo({ top: 0 });
  }, [currentScreen, clientSlug]);

  return (
    <CopilotProvider key={activeClient?.id ?? 'workspace'} clientId={activeClient?.id ?? null} screen={currentScreen}>
      <div className={styles.shell}>
        <Sidebar activeClient={activeClient} navigationClient={navigationClient} currentScreen={currentScreen} />
        <div className={styles.column}>
          <TopBar
            searchPlaceholder={activeClient ? `Search or ask about ${activeClient.name}…` : 'Search clients or ask anything…'}
            extraActions={activeClient ? <ShareClientButton client={activeClient} /> : null}
          />
          <main ref={mainRef} className={styles.main}>
            {children}
          </main>
        </div>
        <CopilotPanel
          screen={currentScreen}
          subjectName={activeClient ? activeClient.name : 'your clients'}
          contextLabel={`${subjectName} · ${screenDefinition(currentScreen).title}`}
        />
      </div>
      <Modal isOpen={isNavigationOpen} onClose={() => setNavigationOpen(false)} label="Navigation" placement="drawer">
        <Sidebar activeClient={activeClient} navigationClient={navigationClient} currentScreen={currentScreen} variant="drawer" />
      </Modal>
      <CommandPalette client={navigationClient} />
    </CopilotProvider>
  );
}
