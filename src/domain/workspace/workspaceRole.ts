import type { Database } from '@/lib/supabase/database.types';

export type WorkspaceRole = Database['public']['Enums']['workspace_role'];
export type ClientScope = Database['public']['Enums']['client_scope'];

export const WORKSPACE_ROLES = ['client_viewer', 'analyst', 'strategist', 'admin'] as const satisfies readonly WorkspaceRole[];

const ROLE_LABELS: Record<WorkspaceRole, string> = {
  client_viewer: 'Client viewer',
  analyst: 'Analyst',
  strategist: 'Strategist',
  admin: 'Admin',
};

export function roleLabel(role: WorkspaceRole): string {
  return ROLE_LABELS[role];
}

/** What a role may do. Mirrors the database's row level security so the UI never offers an action RLS would refuse. */
export class RolePermissions {
  constructor(private readonly role: WorkspaceRole) {}

  get canEditClientData(): boolean {
    return this.role !== 'client_viewer';
  }

  get canCreateClients(): boolean {
    return this.role !== 'client_viewer';
  }

  get canManageWorkspace(): boolean {
    return this.role === 'admin';
  }

  get canApproveAgentActions(): boolean {
    return this.role === 'strategist' || this.role === 'admin';
  }

  /** Replies to low-star reviews are sensitive: strategists and admins post them, others send them for sign-off. */
  get canApproveReviewReplies(): boolean {
    return this.role === 'strategist' || this.role === 'admin';
  }
}
