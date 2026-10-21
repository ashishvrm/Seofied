import type { BrowserSupabase } from '@/lib/supabase/browserSupabase';
import { AgentRepository } from './repositories/AgentRepository';
import { BusinessListingRepository } from './repositories/businessProfiles/BusinessListingRepository';
import { BusinessPostRepository } from './repositories/businessProfiles/BusinessPostRepository';
import { BusinessQuestionRepository } from './repositories/businessProfiles/BusinessQuestionRepository';
import { LocationProfileRepository } from './repositories/businessProfiles/LocationProfileRepository';
import { ReplyRuleRepository } from './repositories/businessProfiles/ReplyRuleRepository';
import { ReviewRepository } from './repositories/businessProfiles/ReviewRepository';
import { ReviewRequestRepository } from './repositories/businessProfiles/ReviewRequestRepository';

import { AlertRepository } from './repositories/AlertRepository';
import { CitationRepository } from './repositories/CitationRepository';
import { ClientRepository } from './repositories/ClientRepository';
import { CompetitorRepository } from './repositories/CompetitorRepository';
import { ContentRepository } from './repositories/ContentRepository';
import { DatasetRepository } from './repositories/DatasetRepository';
import { FunnelRepository } from './repositories/FunnelRepository';
import { GoogleRepository } from './repositories/GoogleRepository';
import { MentionRepository } from './repositories/MentionRepository';
import { NotificationRepository } from './repositories/NotificationRepository';
import { OutreachRepository } from './repositories/OutreachRepository';
import { ReportRepository } from './repositories/ReportRepository';
import { ServerLogRepository } from './repositories/ServerLogRepository';
import { SessionRepository } from './repositories/SessionRepository';
import { SettingsRepository } from './repositories/SettingsRepository';
import { SiteAuditRepository } from './repositories/SiteAuditRepository';
import { SocialRepository } from './repositories/SocialRepository';
import { TaskRepository } from './repositories/TaskRepository';
import { TeamRepository } from './repositories/TeamRepository';
import { TopicMapRepository } from './repositories/TopicMapRepository';
import { TrackedKeywordRepository } from './repositories/TrackedKeywordRepository';
import { WorkloadRepository } from './repositories/WorkloadRepository';
import { WorkspaceAdminRepository } from './repositories/WorkspaceAdminRepository';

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
  readonly siteAudits: SiteAuditRepository;
  readonly serverLogs: ServerLogRepository;
  readonly trackedKeywords: TrackedKeywordRepository;
  readonly competitors: CompetitorRepository;
  readonly mentions: MentionRepository;
  readonly social: SocialRepository;
  readonly outreach: OutreachRepository;
  readonly citations: CitationRepository;
  readonly reviews: ReviewRepository;
  readonly businessListings: BusinessListingRepository;
  readonly businessPosts: BusinessPostRepository;
  readonly businessQuestions: BusinessQuestionRepository;
  readonly reviewRequests: ReviewRequestRepository;
  readonly replyRules: ReplyRuleRepository;
  readonly locationProfiles: LocationProfileRepository;
  readonly reports: ReportRepository;
  readonly funnels: FunnelRepository;
  readonly topicMaps: TopicMapRepository;
  readonly google: GoogleRepository;
  readonly workspaceAdmin: WorkspaceAdminRepository;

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
    this.siteAudits = new SiteAuditRepository(supabase);
    this.serverLogs = new ServerLogRepository(supabase);
    this.trackedKeywords = new TrackedKeywordRepository(supabase);
    this.competitors = new CompetitorRepository(supabase);
    this.mentions = new MentionRepository(supabase);
    this.social = new SocialRepository(supabase);
    this.outreach = new OutreachRepository(supabase);
    this.citations = new CitationRepository(supabase);
    this.reviews = new ReviewRepository(supabase);
    this.businessListings = new BusinessListingRepository(supabase);
    this.businessPosts = new BusinessPostRepository(supabase);
    this.businessQuestions = new BusinessQuestionRepository(supabase);
    this.reviewRequests = new ReviewRequestRepository(supabase);
    this.replyRules = new ReplyRuleRepository(supabase);
    this.locationProfiles = new LocationProfileRepository(supabase);
    this.reports = new ReportRepository(supabase);
    this.funnels = new FunnelRepository(supabase);
    this.topicMaps = new TopicMapRepository(supabase);
    this.google = new GoogleRepository(supabase);
    this.workspaceAdmin = new WorkspaceAdminRepository(supabase);
  }
}
