import { DEMO_CLIENT_DATA, DEMO_REFERENCE_DATA } from '../prototype/prototypeSampleData';
import { prototypeTuples } from '../prototype/prototypeTuples';
import type { SeedContext, SeedModule } from '../SeedContext';
import { SqlExpression, type SqlRow } from '../sql/SqlStatementBuilder';
import { parseCompactNumber } from '../../../src/lib/format/formatters';
import { BusinessProfileSeed } from './businessProfileSeed';
import { CitationSeed } from './citationSeed';
import { SAMPLE_CONTENT_BRIEFS } from './contentBriefs';

const CONTENT_STAGES = ['idea', 'brief_ready', 'drafting', 'in_review', 'published'] as const;
/** The prototype shows content owners by initials; the team directory has their full names. */
const CONTENT_OWNERS: Record<string, string> = { JL: 'Jordan Lee', MR: 'Maya Reyes', Priya: 'Priya Shah', '—': '' };
const OUTREACH_STAGES = ['prospect', 'contacted', 'replied', 'negotiating', 'won'] as const;
const SEVERITY = { Urgent: 'urgent', High: 'high', Medium: 'medium', Low: 'low', 'Good news': 'good_news' } as const;
const PRIORITY = { Urgent: 'urgent', High: 'high', Medium: 'medium', Low: 'low' } as const;
const LISTING_KIND = { Clinic: 'clinic', Department: 'department', Practitioner: 'practitioner' } as const;
const LISTING_STATUS = { Verified: 'verified', 'Pending verification': 'pending_verification' } as const;
const REPLY_ACTION = {
  'Post automatically': 'post_automatically',
  'Draft for approval': 'draft_for_approval',
  'Alert + draft for approval': 'alert_and_draft',
} as const;
const REPLY_TONE = { Warm: 'warm', Formal: 'formal', Brief: 'brief' } as const;
const REPLY_DELAY = {
  Immediately: 'immediately',
  '1 hour': 'one_hour',
  '2 hours': 'two_hours',
  '4 hours': 'four_hours',
  'Next business morning': 'next_business_morning',
} as const;
const POST_TYPE = { Update: 'update', Offer: 'offer', Event: 'event' } as const;
const POST_STATUS = { Draft: 'draft', Scheduled: 'scheduled', Published: 'published' } as const;
const WRITING_STYLE = { Executive: 'executive', Detailed: 'detailed' } as const;
const AGENT_MODE = { Act: 'act', 'Ask first': 'ask_first', Suggest: 'suggest' } as const;

/** Replies already posted to the two reviews the prototype marks as answered. */
const SAMPLE_REPLIES: Record<string, string> = {
  v4: 'Thank you, Tom — we’ll pass your kind words on to Dr. Ruiz. We’re glad your prescription was ready so quickly.',
  v6: 'Thanks so much, Leo! We’re delighted the visit was quick and covered by your insurance. See you next time.',
};

/** When each prospect's last activity happened, matching its label. */
const PROSPECT_ACTIVITY_AT = ['Sep 30', 'Today', 'Oct 2', 'Sep 29', 'Sep 29', 'Sep 12', 'Oct 1', 'Sep 27'];

/** The seeded location with that name, or null for "All locations" and unknown names. */
function locationIdFor(locationName: string, context: SeedContext): string | null {
  const index = DEMO_CLIENT_DATA.LOCS.findIndex(([name]) => name === locationName);
  return index >= 0 ? context.ids.locationId(index) : null;
}

/** Halcyon Health: every workflow table the screens edit. */
export class SampleClientSeed implements SeedModule {
  readonly name = 'sample client workflow';

  statements(context: SeedContext): string[] {
    const client = context.sampleClientId;
    const rows = (build: (clientId: string, context: SeedContext) => SqlRow[]) => build.call(this, client, context);
    return [
      context.sql.insert('client_sites', rows(this.sites)),
      context.sql.insert('client_competitors', rows(this.competitors)),
      context.sql.insert('client_topics', rows(this.topics)),
      context.sql.insert('tracked_keywords', rows(this.trackedKeywords)),
      context.sql.insert('tasks', rows(this.tasks)),
      context.sql.insert('alerts', rows(this.alerts)),
      context.sql.insert('alert_rules', rows(this.alertRules)),
      context.sql.insert('content_items', rows(this.contentItems)),
      context.sql.insert('site_issues', rows(this.siteIssues)),
      // Locations first: listings, reviews, posts and questions point at them.
      ...new CitationSeed(client, context).statements(),
      ...new BusinessProfileSeed(client, context).statements(),
      context.sql.insert('reviews', rows(this.reviews)),
      context.sql.insert('business_listings', rows(this.businessListings)),
      context.sql.insert('review_reply_rules', rows(this.reviewReplyRules)),
      context.sql.insert('business_posts', rows(this.businessPosts)),
      context.sql.insert('outreach_prospects', rows(this.outreachProspects)),
      context.sql.insert('reports', rows(this.reports)),
      context.sql.insert('report_schedules', rows(this.reportSchedules)),
      context.sql.insert('agents', rows(this.agents)),
      context.sql.insert('agent_approvals', rows(this.agentApprovals)),
      context.sql.insert('agent_activity', rows(this.agentActivity)),
    ];
  }

  private sites(clientId: string): SqlRow[] {
    return DEMO_REFERENCE_DATA.OB_SITES.slice(0, 3).map(([domain, label], position) => ({ client_id: clientId, domain, label, position }));
  }

  private competitors(clientId: string): SqlRow[] {
    return DEMO_REFERENCE_DATA.COMPS.slice(0, 4).map(([domain, overlap], position) => ({
      client_id: clientId,
      domain,
      keyword_overlap_percent: parseInt(overlap, 10),
      position,
    }));
  }

  private topics(clientId: string): SqlRow[] {
    return DEMO_REFERENCE_DATA.TOPICS.slice(0, 5).map(([name, keywordCount], position) => ({
      client_id: clientId,
      name,
      keyword_count: keywordCount,
      position,
    }));
  }

  private trackedKeywords(clientId: string, context: SeedContext): SqlRow[] {
    const fromRankings = prototypeTuples.rankings.map(([keyword, , , , , , tag]) => ({
      keyword,
      tags: [tag],
      location: 'New York, NY',
      device: 'both',
      frequency: 'daily',
      added: 'Jun 2',
    }));
    const additions = [
      { keyword: 'online psychiatrist new york', tags: ['Mental health'], location: 'New York, NY', device: 'mobile', frequency: 'daily', added: 'Aug 14' },
      { keyword: 'aetna telehealth coverage', tags: ['Insurance & cost'], location: 'United States', device: 'desktop', frequency: 'daily', added: 'Sep 3' },
    ];
    return [...fromRankings, ...additions].map(({ added, ...keyword }, position) => ({
      client_id: clientId,
      ...keyword,
      position,
      created_at: context.clock.timestamp(added),
    }));
  }

  private tasks(clientId: string, context: SeedContext): SqlRow[] {
    return prototypeTuples.tasks.map(([, title, area, assignee, dueLabel, priority, isDone], position) => ({
      client_id: clientId,
      title,
      area,
      assignee_name: assignee,
      due_date: context.clock.date(dueLabel),
      priority: PRIORITY[priority as keyof typeof PRIORITY],
      completed_at: isDone ? context.clock.timestamp(dueLabel) : null,
      // The sprint started about two weeks ago; spread creation over its first days.
      created_at: new SqlExpression(`now() - interval '${14 - (position % 5)} days'`),
      position,
    }));
  }

  private alerts(clientId: string, context: SeedContext): SqlRow[] {
    return DEMO_CLIENT_DATA.ALERTS.map((alert) => ({
      client_id: clientId,
      title: alert.t,
      message: alert.m,
      severity: SEVERITY[alert.sev as keyof typeof SEVERITY],
      target_screen: alert.go,
      action_label: alert.b,
      occurred_at: context.clock.timestamp(alert.time),
    }));
  }

  private alertRules(clientId: string): SqlRow[] {
    return DEMO_CLIENT_DATA.RULES0.map(([condition, channel, enabled], position) => ({ client_id: clientId, condition, channel, enabled, position }));
  }

  private contentItems(clientId: string, context: SeedContext): SqlRow[] {
    const dueDays = DEMO_CLIENT_DATA.CT_DUE as Record<string, number | null>;
    const topics = DEMO_CLIENT_DATA.CT_TOPIC as Record<string, string>;
    return DEMO_CLIENT_DATA.CT.map((item, position) => {
      const dueDay = dueDays[item.id];
      const isPublished = CONTENT_STAGES[item.col] === 'published';
      const brief = SAMPLE_CONTENT_BRIEFS[item.id];
      return {
        client_id: clientId,
        title: item.t,
        target_keyword: item.kw,
        stage: CONTENT_STAGES[item.col],
        owner_name: CONTENT_OWNERS[item.owner] ?? item.owner,
        quality_score: item.score || null,
        source: item.src,
        monthly_searches: parseCompactNumber(item.vol),
        topic: topics[item.id],
        due_date: dueDay ? context.clock.date(`Oct ${dueDay}`) : null,
        // The insurance piece already has a first draft in the editor (it matches the sample draft).
        body_html: item.id === 'c1' ? DEMO_CLIENT_DATA.DRAFT_HTML : null,
        published_at: isPublished ? context.clock.timestamp('Sep 12') : null,
        brief_outline: brief?.outline ?? [],
        brief_questions: brief?.questions ?? [],
        target_word_count: brief?.targetWordCount ?? 1800,
        position,
      };
    });
  }

  private siteIssues(clientId: string): SqlRow[] {
    return DEMO_CLIENT_DATA.ISSUES.map((issue, position) => ({
      client_id: clientId,
      issue_key: issue.id,
      title: issue.t,
      technical_name: issue.tech,
      severity: SEVERITY[issue.sev as keyof typeof PRIORITY],
      affected_pages: issue.pages,
      monthly_visits_at_risk: issue.visits,
      health_points: issue.pts,
      effort_label: issue.effort,
      location: issue.where,
      explanation: issue.why,
      fix_steps: issue.steps,
      sample_urls: issue.urls,
      fix_snippet: issue.fix,
      position,
    }));
  }

  private reviews(clientId: string, context: SeedContext): SqlRow[] {
    return DEMO_CLIENT_DATA.REVIEWS.map((review) => {
      const reply = SAMPLE_REPLIES[review.id];
      return {
        client_id: clientId,
        author_name: review.n,
        rating: review.r,
        platform: review.src,
        location_id: locationIdFor(review.loc, context),
        body: review.t,
        posted_at: context.clock.ago(review.ago),
        reply_text: reply ?? null,
        replied_at: reply ? new SqlExpression("now() - interval '1 day'") : null,
      };
    });
  }

  private businessListings(clientId: string, context: SeedContext): SqlRow[] {
    const addressByLocation = Object.fromEntries(DEMO_CLIENT_DATA.LOCS.map(([location, address]) => [location, address]));
    return DEMO_CLIENT_DATA.GBL0.map((listing, position) => ({
      client_id: clientId,
      name: listing.n,
      kind: LISTING_KIND[listing.type as keyof typeof LISTING_KIND],
      location_id: locationIdFor(listing.loc, context),
      address: addressByLocation[listing.loc] ?? '',
      status: LISTING_STATUS[listing.s as keyof typeof LISTING_STATUS],
      rating: listing.r,
      review_count: listing.rev,
      health_score: listing.h,
      position,
    }));
  }

  private reviewReplyRules(clientId: string): SqlRow[] {
    return DEMO_CLIENT_DATA.AR0.map((rule, position) => ({
      client_id: clientId,
      name: rule.n,
      star_ratings: rule.stars,
      keywords: rule.kw ? rule.kw.split(',').map((keyword) => keyword.trim()) : [],
      platforms: rule.src === 'All platforms' ? [] : rule.src.split(',').map((platform) => platform.trim()),
      action: REPLY_ACTION[rule.act as keyof typeof REPLY_ACTION],
      tone: REPLY_TONE[rule.tone as keyof typeof REPLY_TONE],
      delay: REPLY_DELAY[rule.delay as keyof typeof REPLY_DELAY],
      enabled: rule.on,
      replies_sent: rule.cnt,
      position,
    }));
  }

  private businessPosts(clientId: string, context: SeedContext): SqlRow[] {
    return DEMO_CLIENT_DATA.POSTS0.map((post) => {
      const performance = /^([\d.]+K?) views · (\d+) clicks$/.exec(post.v);
      const status = POST_STATUS[post.s as keyof typeof POST_STATUS];
      return {
        client_id: clientId,
        title: post.t,
        body: post.t,
        post_type: POST_TYPE[post.type as keyof typeof POST_TYPE],
        call_to_action: post.type === 'Event' ? 'learn_more' : 'book',
        location_id: locationIdFor(post.loc, context),
        status,
        scheduled_for: status === 'scheduled' ? context.clock.timestamp(post.when) : null,
        published_at: status === 'published' ? context.clock.timestamp(post.when.replace('Published ', '')) : null,
        views: performance ? parseCompactNumber(performance[1]) : null,
        clicks: performance ? Number(performance[2]) : null,
      };
    });
  }

  private outreachProspects(clientId: string, context: SeedContext): SqlRow[] {
    return DEMO_CLIENT_DATA.PROS0.map((prospect, position) => ({
      client_id: clientId,
      domain: prospect.d,
      contact: prospect.c,
      authority: prospect.a,
      stage: OUTREACH_STAGES[prospect.st],
      campaign_name: DEMO_REFERENCE_DATA.OUT_CAMPS[prospect.camp],
      last_activity: prospect.last,
      last_activity_at: context.clock.timestamp(PROSPECT_ACTIVITY_AT[position]),
      position,
    }));
  }

  private reports(clientId: string, context: SeedContext): SqlRow[] {
    const details = [
      { status: 'scheduled', period: 'month', scheduledFor: 'Oct 1', sentAt: null, opens: 0 },
      { status: 'draft', period: 'quarter', scheduledFor: null, sentAt: null, opens: 0 },
      { status: 'sent', period: 'month', scheduledFor: null, sentAt: 'Sep 1', opens: 4 },
      { status: 'sent', period: 'custom', scheduledFor: null, sentAt: 'Aug 18', opens: 2 },
    ];
    return DEMO_CLIENT_DATA.RP_LIST.map(([, title, , template], index) => {
      const detail = details[index];
      return {
        client_id: clientId,
        title,
        writing_style: WRITING_STYLE[template as keyof typeof WRITING_STYLE] ?? 'concise',
        period: detail.period,
        period_start: detail.period === 'custom' ? context.clock.date('Jul 19') : null,
        period_end: detail.period === 'custom' ? context.clock.date('Aug 18') : null,
        status: detail.status,
        scheduled_for: detail.scheduledFor ? context.clock.timestamp(detail.scheduledFor) : null,
        sent_at: detail.sentAt ? context.clock.timestamp(detail.sentAt) : null,
        open_count: detail.opens,
      };
    });
  }

  private reportSchedules(clientId: string): SqlRow[] {
    return [{ client_id: clientId, cadence: 'weekly', format: 'pdf', recipients: ['priya@halcyonhealth.com', 'jordan@northwind.agency'], position: 0 }];
  }

  private agents(clientId: string, context: SeedContext): SqlRow[] {
    const lastRuns = ['Sep 27', '12 min ago', 'Sep 29', 'Sep 26', 'Sep 1'];
    return DEMO_CLIENT_DATA.AGENTS2.map(([, name, description, schedule, lastRun, mode], index) => ({
      id: context.ids.agentId(index),
      client_id: clientId,
      agent_key: name.toLowerCase().replace(/\s+/g, '_'),
      name,
      description,
      schedule_label: schedule,
      mode: AGENT_MODE[mode as keyof typeof AGENT_MODE],
      enabled: true,
      last_run_at: context.clock.ago(lastRuns[index]),
      last_run_summary: lastRun.split(' · ')[1] ?? lastRun,
      position: index,
    }));
  }

  private agentApprovals(clientId: string, context: SeedContext): SqlRow[] {
    return DEMO_CLIENT_DATA.APPROVALS.map(([, agentName, title, detail]) => ({
      client_id: clientId,
      agent_id: this.agentIdByName(context, agentName),
      title,
      detail,
      status: 'pending',
    }));
  }

  private agentActivity(clientId: string, context: SeedContext): SqlRow[] {
    return DEMO_CLIENT_DATA.ALOG.map(([when, agentName, summary]) => ({
      client_id: clientId,
      agent_id: this.agentIdByName(context, agentName),
      summary,
      occurred_at: /^\d{2}:\d{2}$/.test(when) ? context.clock.timestamp(`Today · ${when}`) : context.clock.timestamp(when.replace(/ (\d{2}:\d{2})$/, ' · $1')),
    }));
  }

  private agentIdByName(context: SeedContext, agentName: string): string {
    const index = DEMO_CLIENT_DATA.AGENTS2.findIndex(([, name]) => name === agentName);
    if (index < 0) throw new Error(`Unknown agent "${agentName}"`);
    return context.ids.agentId(index);
  }
}
