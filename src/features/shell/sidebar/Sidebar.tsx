'use client';

import { useQueryClient } from '@tanstack/react-query';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Avatar, BrandMark } from '@/components/ui';
import type { ClientSummary } from '@/domain/clients/client';
import { routes } from '@/domain/navigation/routes';
import type { AppScreen } from '@/domain/navigation/screens';
import { roleLabel } from '@/domain/workspace/workspaceRole';
import { useAuthService } from '@/features/auth/useAuthService';
import { classNames } from '@/lib/ui/classNames';
import { useWorkspace } from '../../workspace/WorkspaceProvider';
import { useShell } from '../ShellProvider';
import { ClientSwitcher } from './ClientSwitcher';
import { NavigationMenu } from './NavigationMenu';
import styles from './Sidebar.module.scss';

type SidebarProps = {
  activeClient: ClientSummary | null;
  /** The client whose screens the menu links to (the open one, or the last one worked on). */
  navigationClient: ClientSummary | null;
  currentScreen: AppScreen;
  /** `drawer`: shown inside the mobile navigation drawer instead of as the page's left column. */
  variant?: 'column' | 'drawer';
};

/** The left column: brand, client switcher, screen navigation, settings and the signed-in person. */
export function Sidebar({ activeClient, navigationClient, currentScreen, variant = 'column' }: SidebarProps) {
  const router = useRouter();
  const queryClient = useQueryClient();
  const auth = useAuthService();
  const { session } = useWorkspace();
  const { setPaletteOpen } = useShell();
  const { user, membership } = session;
  const displayName = user.fullName || user.email;

  const signOut = async () => {
    await auth.signOut();
    queryClient.clear();
    router.replace(routes.signIn());
  };

  return (
    <aside className={classNames(styles.sidebar, variant === 'drawer' && styles.drawer)}>
      <Link href={routes.portfolio()} className={styles.brand}>
        <BrandMark />
        <span className={styles.wordmark}>seofied</span>
      </Link>

      <ClientSwitcher activeClient={activeClient} />

      {navigationClient ? <NavigationMenu client={navigationClient} currentScreen={currentScreen} /> : null}

      <div className={styles.spacer} />

      <Link href={routes.settings()} className={classNames(styles.settings, currentScreen === 'settings' && styles.settingsActive)}>
        Settings
      </Link>

      <button type="button" className={styles.ask} onClick={() => setPaletteOpen(true)}>
        <span>
          <span className={styles.askTitle}>Ask Seofied</span>
          <span className={styles.askHint}>Search, jump or ask</span>
        </span>
        <kbd className={styles.shortcut}>⌘K</kbd>
      </button>

      <div className={styles.user}>
        <Avatar name={displayName} tone="strong" />
        <div className={styles.userText}>
          <span className={styles.userName}>{displayName}</span>
          <span className={styles.userRole}>
            {membership.workspaceName} · {roleLabel(membership.role)}
          </span>
        </div>
        <button type="button" className={styles.signOut} onClick={() => void signOut()}>
          Sign out
        </button>
      </div>
    </aside>
  );
}
