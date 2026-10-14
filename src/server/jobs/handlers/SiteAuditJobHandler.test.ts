import { describe, expect, it, vi } from 'vitest';
import type { Logger } from '@/server/logging';
import type { ServerSupabase } from '@/server/supabase/createServerSupabase';
import { NonRetryableJobError } from '../JobHandler';
import type { ClaimedJob } from '../JobQueue';
import { SiteAuditJobHandler } from './SiteAuditJobHandler';

const AUDIT_ID = '11111111-1111-4111-8111-111111111111';
const job = (payload: Record<string, unknown>): ClaimedJob => ({
  id: 'job-1',
  kind: 'site_audit',
  workspaceId: 'w',
  clientId: 'c',
  payload,
  attempt: 1,
  maxAttempts: 2,
});
const context = () => ({ log: { info: vi.fn() } as unknown as Logger, signal: new AbortController().signal, reportProgress: vi.fn() });

describe('SiteAuditJobHandler', () => {
  it('refuses a job without an audit id, without retrying', async () => {
    const supabase = { rpc: vi.fn() } as unknown as ServerSupabase;
    await expect(new SiteAuditJobHandler(supabase, 'secret', 'worker').run(job({}), context())).rejects.toBeInstanceOf(NonRetryableJobError);
  });

  it('skips an audit that was stopped before the worker took it over', async () => {
    const rpc = vi.fn(async () => ({ data: [], error: null }));
    const result = await new SiteAuditJobHandler({ rpc } as unknown as ServerSupabase, 'secret', 'worker-1').run(job({ auditId: AUDIT_ID }), context());
    expect(rpc).toHaveBeenCalledWith('job_site_audit_handoff', { p_job_secret: 'secret', p_job_id: 'job-1', p_worker: 'worker-1' });
    expect(result).toMatchObject({ auditId: AUDIT_ID, skipped: expect.any(String) });
  });
});
