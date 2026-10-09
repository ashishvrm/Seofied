'use client';

import Link from 'next/link';
import { CountBadge, StatusDot } from '@/components/ui';
import { useWorkloadQuery } from '@/data/hooks/useShellQueries';
import { routes } from '@/domain/navigation/routes';
import { NAVIGATION_GROUPS, SCREENS, type AppScreen, type NavigationGroup } from '@/domain/navigation/screens';
import { classNames } from '@/lib/ui/classNames';
import type { PaletteColor } from '@/lib/ui/paletteColor';
import styles from './NavigationMenu.module.scss';
import type { ClientSummary } from '@/domain/clients/client';

const GROUP_COLORS: Record<NavigationGroup, PaletteColor> = {
  Understand: 'chart-2',
  Improve: 'chart-3',
  Local: 'chart-5',
  'Plan & create': 'chart-4',
  Automate: 'chart-6',
};

/** The client's screens grouped by purpose, with counts of open work. */
export function NavigationMenu({ client, currentScreen }: { client: ClientSummary; currentScreen: AppScreen }) {
  const workload = useWorkloadQuery(client.id).data ?? {};
  return (
    <nav className={styles.menu} aria-label="Client screens">
      {NAVIGATION_GROUPS.map((group) => (
        <div key={group} className={styles.group}>
          <span className={styles.groupLabel}>{group}</span>
          {SCREENS.filter((screen) => screen.group === group).map((screen) => {
            const isActive = screen.id === currentScreen;
            const openItems = workload[screen.id as keyof typeof workload] ?? 0;
            return (
              <Link
                key={screen.id}
                href={routes.clientScreen(client, screen.id)}
                className={classNames(styles.item, isActive && styles.active)}
                aria-current={isActive ? 'page' : undefined}
              >
                <span className={styles.itemLabel}>
                  <StatusDot color={GROUP_COLORS[group]} shape="square" />
                  {screen.navigationLabel}
                </span>
                <CountBadge count={openItems} />
              </Link>
            );
          })}
        </div>
      ))}
    </nav>
  );
}
