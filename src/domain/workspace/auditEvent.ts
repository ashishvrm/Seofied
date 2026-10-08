export type AuditEvent = {
  id: string;
  actorLabel: string;
  action: string;
  clientId: string | null;
  occurredAt: string;
};
