import 'server-only';
import { createServer, type Server } from 'node:http';
import type { Logger } from '@/server/logging';
import type { JobRunner } from './JobRunner';

/** Something the worker does on a timer (e.g. queue scheduled audits). Errors are logged, never fatal. */
export type PeriodicTask = { name: string; everyMs: number; run: () => Promise<void> };

/**
 * The worker process: the job runner, periodic tasks and a small health endpoint (Cloud Run sends
 * traffic and health checks to $PORT). stop() is wired to SIGTERM so deploys drain cleanly.
 */
export class WorkerService {
  private server: Server | null = null;
  private readonly timers: NodeJS.Timeout[] = [];
  private readonly busyTasks = new Set<string>();
  private stopping: Promise<void> | null = null;

  constructor(
    private readonly runner: JobRunner,
    private readonly tasks: readonly PeriodicTask[],
    private readonly log: Logger,
    /** Run after the last job finished, e.g. closing the PDF browser. */
    private readonly onStopped: readonly (() => Promise<void>)[] = [],
  ) {}

  async start(port: number): Promise<void> {
    this.runner.start();
    for (const task of this.tasks) {
      void this.runTask(task);
      this.timers.push(setInterval(() => void this.runTask(task), task.everyMs));
    }
    this.server = createServer((request, response) => {
      const isHealthCheck = request.url === '/healthz' || request.url === '/';
      response.writeHead(isHealthCheck ? (this.stopping ? 503 : 200) : 404, { 'content-type': 'application/json', 'cache-control': 'no-store' });
      response.end(isHealthCheck ? JSON.stringify(this.health()) : '{"error":"not_found"}');
    });
    await new Promise<void>((resolve) => this.server?.listen(port, resolve));
    this.log.info('Worker listening', { port });
  }

  health(): { status: 'ok' | 'stopping'; activeJobs: number; kinds: string[] } {
    return { status: this.stopping ? 'stopping' : 'ok', activeJobs: this.runner.activeJobCount, kinds: this.runner.kinds };
  }

  /** Stops claiming work, lets running jobs finish (or hands them back), then closes the server. */
  stop(): Promise<void> {
    this.stopping ??= (async () => {
      this.log.info('Worker stopping');
      for (const timer of this.timers) clearInterval(timer);
      await this.runner.stop();
      for (const cleanUp of this.onStopped) await cleanUp().catch((error: unknown) => this.log.error('Cleaning up after the worker failed', error));
      await new Promise<void>((resolve) => (this.server ? this.server.close(() => resolve()) : resolve()));
      this.log.info('Worker stopped');
    })();
    return this.stopping;
  }

  private async runTask(task: PeriodicTask): Promise<void> {
    if (this.busyTasks.has(task.name) || this.stopping) return;
    this.busyTasks.add(task.name);
    try {
      await task.run();
    } catch (error) {
      this.log.error(`Periodic task "${task.name}" failed`, error);
    } finally {
      this.busyTasks.delete(task.name);
    }
  }
}
