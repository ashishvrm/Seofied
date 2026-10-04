// Typed views over the prototype's positional tuples. TypeScript infers mixed tuples as loose
// unions; naming each position here keeps the seed converters type-checked.
import { DEMO_CLIENT_DATA, DEMO_WORKSPACE_DATA } from './prototypeSampleData';

/** keyword, position, change, best position, url, monthly searches, tag */
export type RankingTuple = [string, number, number, number, string, number, string];
/** id, title, area, assignee, due label, priority, done */
export type TaskTuple = [string, string, string, string, string, string, boolean];
/** when, actor, action */
export type AuditTuple = [string, string, string];
/** provider key, name, description, masked key, enabled (1/0) */
export type AiProviderTuple = [string, string, string, string, number];

export const prototypeTuples = {
  rankings: DEMO_CLIENT_DATA.RK as unknown as RankingTuple[],
  tasks: DEMO_CLIENT_DATA.TASKS0 as unknown as TaskTuple[],
  auditLog: DEMO_WORKSPACE_DATA.AUDIT_LOG as unknown as AuditTuple[],
  aiProviders: DEMO_WORKSPACE_DATA.AIP as unknown as AiProviderTuple[],
};
