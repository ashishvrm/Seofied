import 'server-only';
import { z } from 'zod';
import { ForbiddenError, NotFoundError, UpstreamError } from '@/server/http/ApiError';
import type { ServerSupabase } from '@/server/supabase/createServerSupabase';
import type { ContentBrief } from './ContentWritingService';

const PAGE_INVENTORY_DATASET = 'pages.inventory';
const pageInventorySchema = z.object({ items: z.array(z.object({ path: z.string() })) });

/** A content piece plus what the AI needs to know about the client it's written for. */
export type ContentPiece = {
  id: string;
  title: string;
  targetKeyword: string;
  topic: string;
  briefOutline: string[];
  briefQuestions: string[];
  targetWordCount: number;
  client: { name: string; industry: string; primaryDomain: string };
};

/**
 * Reads and writes content pieces for AI writing, as the signed-in person. Refuses people who
 * can only view the client, so AI credits are spent only by those who could save the result.
 */
export class ContentPieceStore {
  constructor(private readonly supabase: ServerSupabase) {}

  async loadForEditing(clientId: string, contentId: string): Promise<ContentPiece> {
    await this.requireEditor(clientId);
    const { data, error } = await this.supabase
      .from('content_items')
      .select('id, title, target_keyword, topic, brief_outline, brief_questions, target_word_count, clients(name, industry, primary_domain)')
      .eq('id', contentId)
      .eq('client_id', clientId)
      .maybeSingle();
    if (error) throw new UpstreamError('We couldn’t load that content piece.', error);
    if (!data?.clients) throw new NotFoundError('That content piece doesn’t exist or isn’t shared with you.');
    return {
      id: data.id,
      title: data.title,
      targetKeyword: data.target_keyword,
      topic: data.topic,
      briefOutline: data.brief_outline,
      briefQuestions: data.brief_questions,
      targetWordCount: data.target_word_count,
      client: { name: data.clients.name, industry: data.clients.industry, primaryDomain: data.clients.primary_domain ?? '' },
    };
  }

  async saveBrief(contentId: string, brief: ContentBrief): Promise<void> {
    const { error } = await this.supabase
      .from('content_items')
      .update({ brief_outline: brief.outline, brief_questions: brief.questions, target_word_count: brief.targetWordCount, stage: 'brief_ready' })
      .eq('id', contentId);
    if (error) throw new UpstreamError('We couldn’t save the brief.', error);
  }

  /** Paths of the client's known pages (from the page inventory), for internal links. */
  async knownPagePaths(clientId: string): Promise<string[]> {
    const { data } = await this.supabase.from('client_datasets').select('data').eq('client_id', clientId).eq('key', PAGE_INVENTORY_DATASET).maybeSingle();
    const inventory = pageInventorySchema.safeParse(data?.data);
    return inventory.success ? inventory.data.items.map((page) => page.path) : [];
  }

  private async requireEditor(clientId: string): Promise<void> {
    const { data: canEdit, error } = await this.supabase.rpc('can_edit_client', { p_client_id: clientId });
    if (error) throw new UpstreamError('We couldn’t check your access to this client.', error);
    if (!canEdit) throw new ForbiddenError('You can view this client but not edit its content.');
  }
}
