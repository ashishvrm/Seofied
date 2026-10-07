import 'server-only';
import { CALL_TO_ACTION_LABELS, POST_BODY_LIMIT, POST_TYPE_INFO } from '@/domain/businessProfiles/businessPosts';
import { COMMON_FAQ_QUESTIONS } from '@/domain/businessProfiles/businessQuestions';
import { DESCRIPTION_LIMIT } from '@/domain/businessProfiles/locationProfile';
import { LOW_RATING, REPLY_TONE_LABELS } from '@/domain/businessProfiles/reviews';
import { faqDraftSchema, type FaqDraft, type ProfileWritingRequest, type ProfileWritingResult } from '@/domain/businessProfiles/writingRequests';
import type { AiTextGenerator } from '@/server/ai/AiTextGenerator';
import { parseAiJson } from '@/server/ai/parseAiJson';
import { NotFoundError } from '@/server/http/ApiError';
import type { ServerSupabase } from '@/server/supabase/createServerSupabase';

const REPLY_LIMIT = 1_000;
const ANSWER_LIMIT = 1_000;
const FACTS_RULE = 'Never invent prices, insurance plans, opening hours, staff names or medical claims; if a fact is unknown, say how to find out.';

type BusinessContext = { name: string; industry: string; website: string | null };

/** Writes business-profile text (review replies, posts, descriptions, Q&A) with the workspace's AI model. */
export class BusinessProfileWritingService {
  constructor(
    private readonly generator: AiTextGenerator,
    private readonly supabase: ServerSupabase,
  ) {}

  async write(clientId: string, request: ProfileWritingRequest): Promise<ProfileWritingResult> {
    const business = await this.loadBusiness(clientId);
    switch (request.kind) {
      case 'review_reply':
        return { kind: 'text', text: await this.reviewReply(clientId, business, request.reviewId, request.tone) };
      case 'post':
        return { kind: 'text', text: await this.post(clientId, business, request) };
      case 'description':
        return { kind: 'text', text: await this.description(clientId, business, request.locationId) };
      case 'answer':
        return { kind: 'text', text: await this.answer(clientId, business, request.questionId) };
      case 'faqs':
        return { kind: 'faqs', faqs: await this.faqs(clientId, business, request.locationId) };
    }
  }

  private async reviewReply(clientId: string, business: BusinessContext, reviewId: string, tone: keyof typeof REPLY_TONE_LABELS): Promise<string> {
    const { data: review } = await this.supabase
      .from('reviews')
      .select('author_name, rating, platform, body')
      .eq('id', reviewId)
      .eq('client_id', clientId)
      .maybeSingle();
    if (!review) throw new NotFoundError('That review no longer exists.');
    const firstName = review.author_name.split(/\s+/)[0];
    const isUnhappy = review.rating <= LOW_RATING;
    return this.text(
      [
        `You reply to customer reviews on behalf of ${business.name}, a ${business.industry} business.`,
        `Tone: ${REPLY_TONE_LABELS[tone].toLowerCase()}. Under 80 words, plain text, no hashtags, no signature block.`,
        isUnhappy
          ? 'The customer is unhappy: thank them, acknowledge the specific problem without being defensive, and invite them to continue the conversation privately.'
          : 'Thank them warmly and mention one specific thing they said.',
        'Never reveal or confirm health details, appointments or anything that identifies them as a patient.',
        FACTS_RULE,
      ],
      `${review.rating}-star review on ${review.platform} from ${firstName}:\n"${review.body}"`,
      REPLY_LIMIT,
    );
  }

  private async post(clientId: string, business: BusinessContext, request: Extract<ProfileWritingRequest, { kind: 'post' }>): Promise<string> {
    const location = request.locationId ? await this.loadLocation(clientId, request.locationId) : null;
    return this.text(
      [
        `You write Google Business Profile posts for ${business.name}, a ${business.industry} business.`,
        'Under 60 words, plain text, friendly and concrete, one clear next step that matches the button. No hashtags, no emoji.',
        FACTS_RULE,
      ],
      [
        `Post type: ${POST_TYPE_INFO[request.postType].label}.`,
        `Button: ${CALL_TO_ACTION_LABELS[request.callToAction]}.`,
        `Shown at: ${location ? `${location.name} (${location.address})` : 'every location'}.`,
        request.brief ? `What it should be about: ${request.brief}` : 'Pick a timely, useful topic for this kind of business.',
      ].join('\n'),
      POST_BODY_LIMIT,
    );
  }

  private async description(clientId: string, business: BusinessContext, locationId: string): Promise<string> {
    const location = await this.loadLocation(clientId, locationId);
    return this.text(
      [
        `You write the "From the business" description on Google Business Profile for ${business.name}.`,
        `Between 400 and ${DESCRIPTION_LIMIT - 50} characters, plain text, no URLs, no phone numbers, no superlatives like "best".`,
        'Say what the business offers, who it is for and what makes it convenient, using only the facts given.',
        FACTS_RULE,
      ],
      [
        `Industry: ${business.industry}. Category: ${location.primary_category || 'not set'}.`,
        `Location: ${location.name}, ${location.address}.`,
        `Attributes: ${location.attributes.join(', ') || 'none listed'}.`,
        `Current description: ${location.description || '(empty)'}`,
      ].join('\n'),
      DESCRIPTION_LIMIT,
    );
  }

  private async answer(clientId: string, business: BusinessContext, questionId: string): Promise<string> {
    const { data: question } = await this.supabase
      .from('business_questions')
      .select('question, location_id')
      .eq('id', questionId)
      .eq('client_id', clientId)
      .maybeSingle();
    if (!question) throw new NotFoundError('That question no longer exists.');
    const location = question.location_id ? await this.loadLocation(clientId, question.location_id) : null;
    return this.text(
      [
        `You answer public questions on Google Business Profile for ${business.name}, a ${business.industry} business.`,
        'Under 60 words, plain text, helpful and direct.',
        FACTS_RULE,
      ],
      [
        location ? `Location: ${location.name}, ${location.address}.` : '',
        business.website ? `Website: ${business.website}.` : '',
        `Question: ${question.question}`,
      ]
        .filter(Boolean)
        .join('\n'),
      ANSWER_LIMIT,
    );
  }

  private async faqs(clientId: string, business: BusinessContext, locationId: string | null): Promise<FaqDraft[]> {
    const location = locationId ? await this.loadLocation(clientId, locationId) : null;
    const generation = await this.generator.generate({
      systemInstruction: [
        `You write owner FAQs for the Google Business Profile of ${business.name}, a ${business.industry} business.`,
        'Answer each question in under 50 words. Reply with JSON only: [{"question": "...", "answer": "..."}].',
        FACTS_RULE,
      ].join('\n'),
      messages: [
        {
          role: 'user',
          text: [
            location ? `Location: ${location.name}, ${location.address}. Attributes: ${location.attributes.join(', ') || 'none listed'}.` : 'All locations.',
            business.website ? `Website: ${business.website}.` : '',
            'Questions:',
            ...COMMON_FAQ_QUESTIONS.map((question) => `- ${question}`),
          ]
            .filter(Boolean)
            .join('\n'),
        },
      ],
      temperature: 0.4,
      maxOutputTokens: 1500,
      responseFormat: 'json',
    });
    return parseAiJson(generation.text, faqDraftSchema, 'FAQs');
  }

  private async text(rules: string[], prompt: string, limit: number): Promise<string> {
    const generation = await this.generator.generate({
      systemInstruction: rules.join('\n'),
      messages: [{ role: 'user', text: prompt }],
      temperature: 0.6,
      maxOutputTokens: 800,
    });
    return generation.text.trim().slice(0, limit);
  }

  private async loadBusiness(clientId: string): Promise<BusinessContext> {
    const { data } = await this.supabase.from('clients').select('name, industry, primary_domain').eq('id', clientId).maybeSingle();
    if (!data) throw new NotFoundError('That client doesn’t exist or isn’t shared with you.');
    return { name: data.name, industry: data.industry, website: data.primary_domain };
  }

  private async loadLocation(clientId: string, locationId: string) {
    const { data } = await this.supabase
      .from('business_locations')
      .select('name, address, primary_category, description, attributes')
      .eq('id', locationId)
      .eq('client_id', clientId)
      .maybeSingle();
    if (!data) throw new NotFoundError('That location no longer exists.');
    return data;
  }
}
