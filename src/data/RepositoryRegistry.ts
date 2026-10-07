import type { BrowserSupabase } from '@/lib/supabase/browserSupabase';
import { AgentRepository } from './repositories/AgentRepository';
import { AlertRepository } from './repositories/AlertRepository';
import { CitationRepository } from './repositories/CitationRepository';
import { ClientRepository } from './repositories/ClientRepository';
import { CompetitorRepository } from './repositories/CompetitorRepository';
import { ContentRepository } from './repositories/ContentRepository';
import { DatasetRepository } from './repositories/DatasetRepository';
import { IntegrationRepository } from './repositories/IntegrationRepository';
import { NotificationRepository } from './repositories/NotificationRepository';
import { OutreachRepository } from './repositories/OutreachRepository';
import { SessionRepository } from './repositories/SessionRepository';
import { SettingsRepository } from './repositories/SettingsRepository';
import { SiteIssueRepository } from './repositories/SiteIssueRepository';
import { TaskRepository } from './repositories/TaskRepository';
import { TeamRepository } from './repositories/TeamRepository';
import { TrackedKeywordRepository } from './repositories/TrackedKeywordRepository';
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
  readonly settings: SettingsRepository;
  readonly agents: AgentRepository;
  readonly team: TeamRepository;
  readonly tasks: TaskRepository;
  readonly alerts: AlertRepository;
  readonly content: ContentRepository;
  readonly siteIssues: SiteIssueRepository;
  readonly trackedKeywords: TrackedKeywordRepository;
  readonly competitors: CompetitorRepository;
  readonly outreach: OutreachRepository;
  readonly integrations: IntegrationRepository;
  readonly citations: CitationRepository;

  constructor(supabase: BrowserSupabase) {
    this.session = new SessionRepository(supabase);
    this.clients = new ClientRepository(supabase);
    this.datasets = new DatasetRepository(supabase);
    this.notifications = new NotificationRepository(supabase);
    this.workload = new WorkloadRepository(supabase);
    this.settings = new SettingsRepository(supabase);
    this.agents = new AgentRepository(supabase);
    this.team = new TeamRepository(supabase);
    this.tasks = new TaskRepository(supabase);
    this.alerts = new AlertRepository(supabase);
    this.content = new ContentRepository(supabase);
    this.siteIssues = new SiteIssueRepository(supabase);
    this.trackedKeywords = new TrackedKeywordRepository(supabase);
    this.competitors = new CompetitorRepository(supabase);
    this.outreach = new OutreachRepository(supabase);
    this.integrations = new IntegrationRepository(supabase);
    this.citations = new CitationRepository(supabase);
  }
}
