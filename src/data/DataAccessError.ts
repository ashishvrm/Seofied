/** A database call failed. `operation` names what was attempted, for logs and debugging. */
export class DataAccessError extends Error {
  constructor(
    readonly operation: string,
    readonly reason: string,
    readonly code?: string,
  ) {
    super(`${operation} failed: ${reason}`);
    this.name = 'DataAccessError';
  }

  /** A check constraint or limit refused the write; `reason` is then written for people (e.g. a plan limit). */
  get isLimitReached(): boolean {
    return this.code === '23514';
  }

  /** Row level security refused the write (the person's role does not allow it). */
  get isPermissionDenied(): boolean {
    return this.code === '42501' || /row-level security/i.test(this.reason);
  }
}
