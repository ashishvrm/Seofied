import { afterEach, describe, expect, it, vi } from 'vitest';
import type { Logger } from '@/server/logging';
import type { JobRunner } from './JobRunner';
import { WorkerService } from './WorkerService';

const log = { info: vi.fn(), warn: vi.fn(), error: vi.fn(), child: () => log } as unknown as Logger;
const runner = () => ({ start: vi.fn(), stop: vi.fn(async () => undefined), activeJobCount: 1, kinds: ['site_audit'] }) as unknown as JobRunner;
let service: WorkerService | null = null;

afterEach(async () => {
  await service?.stop();
  service = null;
});

describe('WorkerService', () => {
  it('serves a health check and stops cleanly', async () => {
    const jobs = runner();
    service = new WorkerService(jobs, [], log);
    await service.start(0);
    const address = (service as unknown as { server: { address: () => { port: number } } }).server.address();
    const response = await fetch(`http://127.0.0.1:${address.port}/healthz`);
    expect(response.status).toBe(200);
    expect(await response.json()).toEqual({ status: 'ok', activeJobs: 1, kinds: ['site_audit'] });
    expect((await fetch(`http://127.0.0.1:${address.port}/nope`)).status).toBe(404);
    await service.stop();
    expect(jobs.stop).toHaveBeenCalledOnce();
  });

  it('runs periodic tasks without overlapping and survives their errors', async () => {
    let calls = 0;
    const task = {
      name: 'tick',
      everyMs: 10,
      run: vi.fn(async () => {
        calls += 1;
        if (calls === 1) throw new Error('boom');
      }),
    };
    service = new WorkerService(runner(), [task], log);
    await service.start(0);
    await new Promise((resolve) => setTimeout(resolve, 60));
    expect(task.run.mock.calls.length).toBeGreaterThan(1);
    expect(log.error).toHaveBeenCalledWith('Periodic task "tick" failed', expect.any(Error));
  });
});
