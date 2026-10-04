import type { ReactNode } from 'react';
import { WorkspaceProvider } from '@/features/workspace/WorkspaceProvider';

/** Every signed-in page: the person's session and workspace are loaded once here. */
export default function WorkspaceLayout({ children }: { children: ReactNode }) {
  return <WorkspaceProvider>{children}</WorkspaceProvider>;
}
