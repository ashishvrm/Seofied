import Link from 'next/link';
import type { ReactNode } from 'react';
import { BrandMark } from '@/components/ui';
import { routes } from '@/domain/navigation/routes';
import styles from './Onboarding.module.scss';

/** The plain frame onboarding uses instead of the app shell: logo, a way back, and the step. */
export function OnboardingFrame({ children }: { children: ReactNode }) {
  return (
    <div className={styles.frame}>
      <header className={styles.header}>
        <BrandMark size="sm" />
        <Link href={routes.portfolio()} className={styles.back}>
          ← All clients
        </Link>
      </header>
      <main className={styles.main}>{children}</main>
    </div>
  );
}
