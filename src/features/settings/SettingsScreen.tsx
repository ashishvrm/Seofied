'use client';

import type { ReactNode } from 'react';
import { Accent, Page, ScreenHero } from '@/components/ui';
import { useUrlTab } from '@/lib/hooks/useUrlTab';
import { classNames } from '@/lib/ui/classNames';
import { useWorkspace } from '../workspace/WorkspaceProvider';
import styles from './SettingsScreen.module.scss';
import { AiProvidersTab } from './tabs/AiProvidersTab';
import { ApiKeysTab } from './tabs/ApiKeysTab';
import { AuditTab } from './tabs/AuditTab';
import { IntegrationsTab } from './tabs/IntegrationsTab';
import { NotificationsTab } from './tabs/NotificationsTab';
import { PlanTab } from './tabs/PlanTab';
import { ProfileTab } from './tabs/ProfileTab';
import { TeamTab } from './tabs/TeamTab';
import { WorkspaceTab } from './tabs/WorkspaceTab';

type SettingsTab = { value: string; label: string; group: 'You' | 'Workspace'; adminOnly: boolean; render: () => ReactNode };

const TABS = [
  { value: 'profile', label: 'Profile & security', group: 'You', adminOnly: false, render: () => <ProfileTab /> },
  { value: 'notifications', label: 'Notifications', group: 'You', adminOnly: false, render: () => <NotificationsTab /> },
  { value: 'team', label: 'Team', group: 'Workspace', adminOnly: false, render: () => <TeamTab /> },
  { value: 'integrations', label: 'Integrations', group: 'Workspace', adminOnly: false, render: () => <IntegrationsTab /> },
  { value: 'workspace', label: 'Workspace & branding', group: 'Workspace', adminOnly: true, render: () => <WorkspaceTab /> },
  { value: 'plan', label: 'Plan & usage', group: 'Workspace', adminOnly: false, render: () => <PlanTab /> },
  { value: 'ai', label: 'AI providers', group: 'Workspace', adminOnly: true, render: () => <AiProvidersTab /> },
  { value: 'api', label: 'API keys', group: 'Workspace', adminOnly: true, render: () => <ApiKeysTab /> },
  { value: 'audit', label: 'Audit log', group: 'Workspace', adminOnly: true, render: () => <AuditTab /> },
] as const satisfies readonly SettingsTab[];

/** Settings: the person's own profile and preferences, then the workspace (admin-only parts hidden from others). */
export function SettingsScreen() {
  const { session, permissions } = useWorkspace();
  const tabs = TABS.filter((tab) => !tab.adminOnly || permissions.canManageWorkspace);
  const [activeTab, openTab] = useUrlTab(tabs);
  const active = tabs.find((tab) => tab.value === activeTab) ?? tabs[0];

  return (
    <Page>
      <ScreenHero
        eyebrow="Settings"
        context={session.membership.workspaceName}
        title={
          <>
            Settings for <Accent>{session.membership.workspaceName}</Accent>
          </>
        }
        description="Your profile and security, the team, connected tools, AI providers and the audit trail."
      />
      <div className={styles.layout}>
        <nav className={styles.nav} aria-label="Settings sections">
          {(['You', 'Workspace'] as const).map((group) => (
            <div key={group} className={styles.navGroup}>
              <span className={styles.navHeading}>{group}</span>
              {tabs
                .filter((tab) => tab.group === group)
                .map((tab) => (
                  <button
                    key={tab.value}
                    type="button"
                    className={classNames(styles.navItem, tab.value === active.value && styles.navItemActive)}
                    aria-current={tab.value === active.value ? 'page' : undefined}
                    onClick={() => openTab(tab.value)}
                  >
                    {tab.label}
                  </button>
                ))}
            </div>
          ))}
        </nav>
        <section className={styles.content} aria-label={active.label}>
          {active.render()}
        </section>
      </div>
    </Page>
  );
}
