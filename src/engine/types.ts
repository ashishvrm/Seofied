import type { DEMO_CLIENT_DATA, DEMO_CLIENT_ROWS, DEMO_WORKSPACE_DATA } from '@/data/demo';

/**
 * Everything the screens read about the current workspace and client. The shapes match the
 * prototype's sample data (src/data/demo.ts); at runtime the values come from Supabase.
 */
export type SeofiedData = typeof DEMO_WORKSPACE_DATA & typeof DEMO_CLIENT_DATA & { CLIENTS: typeof DEMO_CLIENT_ROWS };

export type ClientRef = { id: string; name: string };

export type Session = {
  userId: string;
  email: string;
  fullName: string;
  role: string;
  workspaceId: string;
  workspaceName: string;
  clients: ClientRef[];
};
