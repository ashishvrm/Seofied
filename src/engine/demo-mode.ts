// Demo mode (NEXT_PUBLIC_DEMO_MODE=1): runs the app on the bundled sample data with no
// Supabase connection and no saving. Useful for design reviews and local UI work.
/* eslint-disable @typescript-eslint/no-explicit-any */
import type { SeofiedData, Session } from './types';

export const DEMO_MODE = process.env.NEXT_PUBLIC_DEMO_MODE === '1';

export async function loadDemo(): Promise<{ session: Session; data: SeofiedData; state: Record<string, any> }> {
  const { DEMO_CLIENT_DATA, DEMO_CLIENT_ROWS, DEMO_WORKSPACE_DATA } = await import('@/data/demo');
  const clients = (DEMO_CLIENT_ROWS as any[]).map((c, i) => ({ id: 'demo-' + i, name: c[0] as string }));
  return {
    session: {
      userId: 'demo', email: 'maya@northwind.agency', fullName: 'Maya Reyes', role: 'Admin',
      workspaceId: 'demo', workspaceName: 'Northwind Agency', clients,
    },
    data: { ...DEMO_WORKSPACE_DATA, ...DEMO_CLIENT_DATA, CLIENTS: DEMO_CLIENT_ROWS } as SeofiedData,
    state: {},
  };
}
