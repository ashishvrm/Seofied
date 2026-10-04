import type { ReactNode } from 'react';
import { AppShell } from '@/features/shell/AppShell';
import { ShellProvider } from '@/features/shell/ShellProvider';

/** Pages inside the app frame (sidebar, top bar, Copilot). Onboarding sits outside it. */
export default function ShellLayout({ children }: { children: ReactNode }) {
  return (
    <ShellProvider>
      <AppShell>{children}</AppShell>
    </ShellProvider>
  );
}
