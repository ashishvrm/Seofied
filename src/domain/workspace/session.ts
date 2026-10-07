import type { ClientScope, WorkspaceRole } from './workspaceRole';

export type SessionUser = {
  userId: string;
  email: string;
  fullName: string;
  jobTitle: string;
};

export type WorkspaceMembership = {
  workspaceId: string;
  workspaceName: string;
  plan: string;
  role: WorkspaceRole;
  clientScope: ClientScope;
};

/** The signed-in person and the workspace they are working in. */
export type WorkspaceSession = {
  user: SessionUser;
  membership: WorkspaceMembership;
};

/**
 * Who is using the app right now. Signed-out visitors and people without a workspace are told
 * apart so each is sent to the right place.
 */
export type SessionLookup = { kind: 'signed_out' } | { kind: 'no_workspace' } | { kind: 'ready'; session: WorkspaceSession };

/** "Maya Reyes" → "MR"; falls back to the email's first letters. */
export function initialsFor(nameOrEmail: string): string {
  const words = nameOrEmail
    .split('@')[0]
    .split(/[\s._-]+/)
    .filter(Boolean);
  return words
    .slice(0, 2)
    .map((word) => word[0])
    .join('')
    .toUpperCase();
}

/** The name to show for a person, falling back to their email's name part. */
export function fullNameOf(user: SessionUser): string {
  return user.fullName || user.email.split('@')[0];
}

export function firstNameOf(user: SessionUser): string {
  return fullNameOf(user).split(/\s+/)[0];
}
