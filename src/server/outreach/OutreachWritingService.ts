import 'server-only';
import { OUTREACH_STAGE_INFO, type OutreachStage } from '@/domain/links/outreachProspect';
import type { AiTextGenerator } from '@/server/ai/AiTextGenerator';
import { NotFoundError } from '@/server/http/ApiError';
import type { ServerSupabase } from '@/server/supabase/createServerSupabase';

const MAX_EMAIL_CHARACTERS = 1_200;

/** What each stage's next email should try to do. */
const STAGE_GOAL: Record<OutreachStage, string> = {
  prospect: 'Write a short first pitch that offers something genuinely useful to their readers.',
  contacted: 'Write a polite follow-up to a pitch that hasn’t been answered yet; add one new reason to care.',
  replied: 'They replied with interest: answer helpfully and suggest the exact page or resource they could link to.',
  negotiating: 'They are considering a link: make it easy to say yes (offer a quote, data or a ready-made snippet).',
  won: 'They linked to us: write a short thank-you that keeps the relationship warm.',
};

/** Drafts outreach emails for link building with the workspace's AI model. */
export class OutreachWritingService {
  constructor(
    private readonly generator: AiTextGenerator,
    private readonly supabase: ServerSupabase,
  ) {}

  async draftFollowUp(clientId: string, prospectId: string, senderId: string): Promise<string> {
    const [client, prospect, sender] = await Promise.all([
      this.supabase.from('clients').select('name, industry, primary_domain').eq('id', clientId).maybeSingle(),
      this.supabase
        .from('outreach_prospects')
        .select('domain, contact, stage, campaign_name, last_activity')
        .eq('id', prospectId)
        .eq('client_id', clientId)
        .maybeSingle(),
      this.supabase.from('profiles').select('full_name').eq('user_id', senderId).maybeSingle(),
    ]);
    if (!client.data) throw new NotFoundError('That client doesn’t exist or isn’t shared with you.');
    if (!prospect.data) throw new NotFoundError('That prospect no longer exists.');
    const contactName = prospect.data.contact.split('·')[0].trim();
    const senderName = sender.data?.full_name.split(' ')[0] || 'the team';

    const generation = await this.generator.generate({
      systemInstruction: [
        `You write link-building outreach emails for ${client.data.name}, a ${client.data.industry} business${client.data.primary_domain ? ` (${client.data.primary_domain})` : ''}.`,
        'Sound like a real person: warm, specific, under 120 words, no flattery, no subject line, no placeholders like [Name] unless a fact is unknown.',
        'Never invent statistics, prices or partnerships. Reply with the email body only, as plain text.',
      ].join('\n'),
      messages: [
        {
          role: 'user',
          text: [
            `Recipient: ${contactName || 'the editorial team'} at ${prospect.data.domain}.`,
            `Campaign: ${prospect.data.campaign_name || 'general link building'}.`,
            `Where things stand: ${OUTREACH_STAGE_INFO[prospect.data.stage].label}${prospect.data.last_activity ? ` — ${prospect.data.last_activity}` : ''}.`,
            STAGE_GOAL[prospect.data.stage],
            `Sign off as ${senderName}.`,
          ].join('\n'),
        },
      ],
      temperature: 0.7,
      maxOutputTokens: 800,
    });
    return generation.text.slice(0, MAX_EMAIL_CHARACTERS);
  }
}
