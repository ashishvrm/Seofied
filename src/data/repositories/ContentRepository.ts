import type { ContentItem, ContentStage, NewContentItem } from '@/domain/content/contentItem';
import type { Tables } from '@/lib/supabase/database.types';
import { SupabaseRepository } from './SupabaseRepository';

const CONTENT_COLUMNS =
  'id, slug, title, target_keyword, stage, owner_name, source, monthly_searches, topic, due_date, body_html, published_at, brief_outline, brief_questions, target_word_count, quality_score';

type ContentRow = Pick<
  Tables<'content_items'>,
  | 'id'
  | 'slug'
  | 'title'
  | 'target_keyword'
  | 'stage'
  | 'owner_name'
  | 'source'
  | 'monthly_searches'
  | 'topic'
  | 'due_date'
  | 'body_html'
  | 'published_at'
  | 'brief_outline'
  | 'brief_questions'
  | 'target_word_count'
  | 'quality_score'
>;

/** A client's content pipeline: briefs, drafts and published pieces. */
export class ContentRepository extends SupabaseRepository {
  async listForClient(clientId: string): Promise<ContentItem[]> {
    const rows = await this.required('List content', this.supabase.from('content_items').select(CONTENT_COLUMNS).eq('client_id', clientId).order('position'));
    return rows.map(ContentRepository.toContentItem);
  }

  async create(clientId: string, item: NewContentItem): Promise<ContentItem> {
    const row = await this.required(
      'Create content',
      this.supabase
        .from('content_items')
        .insert({
          client_id: clientId,
          title: item.title.trim(),
          target_keyword: item.targetKeyword.trim().toLowerCase(),
          topic: item.topic.trim(),
          owner_name: item.ownerName.trim(),
          due_date: item.dueDate,
          source: item.source ?? 'Added by your team',
          stage: 'idea',
        })
        .select(CONTENT_COLUMNS)
        .single(),
    );
    return ContentRepository.toContentItem(row);
  }

  async moveToStage(contentId: string, stage: ContentStage): Promise<void> {
    const publishedAt = stage === 'published' ? new Date().toISOString() : null;
    await this.execute('Move content', this.supabase.from('content_items').update({ stage, published_at: publishedAt }).eq('id', contentId));
  }

  /** Saves a brief written outside the editor (the AI writer) and moves the piece to drafting. */
  async saveBrief(contentId: string, brief: Pick<ContentItem, 'briefOutline' | 'briefQuestions' | 'targetWordCount'>): Promise<void> {
    await this.execute(
      'Save brief',
      this.supabase
        .from('content_items')
        .update({
          brief_outline: [...brief.briefOutline],
          brief_questions: [...brief.briefQuestions],
          target_word_count: brief.targetWordCount,
          stage: 'drafting',
        })
        .eq('id', contentId),
    );
  }

  async saveDraft(contentId: string, bodyHtml: string, readinessScore: number): Promise<void> {
    await this.execute('Save draft', this.supabase.from('content_items').update({ body_html: bodyHtml, quality_score: readinessScore }).eq('id', contentId));
  }

  private static toContentItem(row: ContentRow): ContentItem {
    return {
      id: row.id,
      slug: row.slug,
      title: row.title,
      targetKeyword: row.target_keyword,
      stage: row.stage,
      ownerName: row.owner_name,
      source: row.source,
      monthlySearches: row.monthly_searches,
      topic: row.topic,
      dueDate: row.due_date,
      bodyHtml: row.body_html,
      publishedAt: row.published_at,
      briefOutline: row.brief_outline,
      briefQuestions: row.brief_questions,
      targetWordCount: row.target_word_count,
      readinessScore: row.quality_score,
    };
  }
}
