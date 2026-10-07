import { DEMO_CLIENT_DATA } from '../prototype/prototypeSampleData';
import type { SeedContext } from '../SeedContext';
import type { SqlRow } from '../sql/SqlStatementBuilder';

const CHANNEL = { Email: 'email', SMS: 'sms' } as const;
const REVIEW_REQUEST_MESSAGE = 'Hi {first name}, thanks for visiting Halcyon Health. Would you take 30 seconds to share how it went? {review link}';
/** Which prototype campaigns are still running; the win-back campaign was paused. */
const REQUEST_STATUS = ['active', 'active', 'paused'] as const;
const REQUEST_TIMING = ['two_hours_after_visit', 'next_morning', 'three_days_after_visit'] as const;

/** Halcyon Health's profile questions and review-request campaigns, from the prototype's Business profiles screen. */
export class BusinessProfileSeed {
  constructor(
    private readonly clientId: string,
    private readonly context: SeedContext,
  ) {}

  statements(): string[] {
    return [this.context.sql.insert('business_questions', this.questions()), this.context.sql.insert('review_request_campaigns', this.reviewRequests())];
  }

  private questions(): SqlRow[] {
    return DEMO_CLIENT_DATA.QNA.map(([question, answer, askedAgo, locationName]) => {
      const locationIndex = DEMO_CLIENT_DATA.LOCS.findIndex(([name]) => name === locationName);
      return {
        client_id: this.clientId,
        location_id: locationIndex >= 0 ? this.context.ids.locationId(locationIndex) : null,
        question,
        asked_at: this.context.clock.ago(askedAgo),
        answer: answer || null,
        answered_at: answer ? this.context.clock.ago('3 days ago') : null,
      };
    });
  }

  private reviewRequests(): SqlRow[] {
    return DEMO_CLIENT_DATA.RQ.map(([name, channel, sent, openRate, clickRate, reviewsGained], index) => ({
      client_id: this.clientId,
      name,
      channel: CHANNEL[channel as keyof typeof CHANNEL],
      message: REVIEW_REQUEST_MESSAGE,
      send_timing: REQUEST_TIMING[index],
      status: REQUEST_STATUS[index],
      sent_count: sent,
      opened_count: Math.round((Number(sent) * Number(openRate)) / 100),
      clicked_count: Math.round((Number(sent) * Number(clickRate)) / 100),
      reviews_gained: reviewsGained,
    }));
  }
}
