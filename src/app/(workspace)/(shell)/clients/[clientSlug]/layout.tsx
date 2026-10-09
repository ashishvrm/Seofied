import type { ReactNode } from 'react';
import { ActiveClientProvider } from '@/features/workspace/ActiveClientProvider';

/** Every client screen: resolves the client from the URL and checks the person can see it. */
export default async function ClientLayout({ children, params }: { children: ReactNode; params: Promise<{ clientSlug: string }> }) {
  const { clientSlug } = await params;
  return <ActiveClientProvider clientSlug={decodeURIComponent(clientSlug)}>{children}</ActiveClientProvider>;
}
