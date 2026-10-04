import type { BrowserSupabase } from '@/lib/supabase/browserSupabase';
import { ClientRepository } from './repositories/ClientRepository';
import { DatasetRepository } from './repositories/DatasetRepository';
import { NotificationRepository } from './repositories/NotificationRepository';
import { SessionRepository } from './repositories/SessionRepository';
import { WorkloadRepository } from './repositories/WorkloadRepository';

/**
 * Every repository, built once around the signed-in person's Supabase client. Components get
 * it through DataProvider (dependency injection), never by constructing repositories themselves.
 */
export class RepositoryRegistry {
  readonly session: SessionRepository;
  readonly clients: ClientRepository;
  readonly datasets: DatasetRepository;
  readonly notifications: NotificationRepository;
  readonly workload: WorkloadRepository;

  constructor(supabase: BrowserSupabase) {
    this.session = new SessionRepository(supabase);
    this.clients = new ClientRepository(supabase);
    this.datasets = new DatasetRepository(supabase);
    this.notifications = new NotificationRepository(supabase);
    this.workload = new WorkloadRepository(supabase);
  }
}
