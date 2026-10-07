import type { BusinessQuestion } from '@/domain/businessProfiles/businessQuestions';
import type { Database } from '@/lib/supabase/database.types';
import { SupabaseRepository } from '../SupabaseRepository';

const QUESTION_COLUMNS = 'id, location_id, question, asked_at, is_owner_question, answer, answered_at';

type QuestionRow = Pick<
  Database['public']['Tables']['business_questions']['Row'],
  'id' | 'location_id' | 'question' | 'asked_at' | 'is_owner_question' | 'answer' | 'answered_at'
>;

/** Questions asked on the client's profiles, and the owner's answers and FAQs. */
export class BusinessQuestionRepository extends SupabaseRepository {
  async list(clientId: string): Promise<BusinessQuestion[]> {
    const rows = await this.required(
      'List profile questions',
      this.supabase.from('business_questions').select(QUESTION_COLUMNS).eq('client_id', clientId).order('asked_at', { ascending: false }),
    );
    return rows.map(toQuestion);
  }

  async answer(questionId: string, answer: string): Promise<BusinessQuestion> {
    const row = await this.required(
      'Answer profile question',
      this.supabase
        .from('business_questions')
        .update({ answer: answer.trim(), answered_at: new Date().toISOString() })
        .eq('id', questionId)
        .select(QUESTION_COLUMNS)
        .single(),
    );
    return toQuestion(row);
  }

  /** Owner FAQs: questions the business asks and answers itself so they show on the profile. */
  async addOwnerQuestions(
    clientId: string,
    questions: readonly { question: string; answer: string; locationId: string | null }[],
  ): Promise<BusinessQuestion[]> {
    if (!questions.length) return [];
    const answeredAt = new Date().toISOString();
    const rows = await this.required(
      'Add owner FAQs',
      this.supabase
        .from('business_questions')
        .insert(
          questions.map((entry) => ({
            client_id: clientId,
            location_id: entry.locationId,
            question: entry.question,
            answer: entry.answer,
            answered_at: answeredAt,
            is_owner_question: true,
          })),
        )
        .select(QUESTION_COLUMNS),
    );
    return rows.map(toQuestion);
  }
}

function toQuestion(row: QuestionRow): BusinessQuestion {
  return {
    id: row.id,
    locationId: row.location_id,
    question: row.question,
    askedAt: row.asked_at,
    isOwnerQuestion: row.is_owner_question,
    answer: row.answer,
    answeredAt: row.answered_at,
  };
}
