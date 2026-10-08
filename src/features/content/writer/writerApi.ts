import type { ArticleAngle, ArticleResearch, Audience, OutlineSection, SectionEditMode, WritingTone } from '@/domain/writer/articlePlan';
import { apiClient } from '@/lib/http/ApiClient';

type Topic = { topic: string; keyword: string };

/** The AI writer's research, outline and section endpoints. */
export const writerApi = {
  research: (clientId: string, topic: Topic) => apiClient.post<ArticleResearch>(`/api/clients/${clientId}/writer/research`, topic),
  outline: (
    clientId: string,
    plan: Topic & { angle: ArticleAngle; tone: WritingTone; audience: Audience; questions: readonly string[]; targetWordCount: number },
  ) => apiClient.post<{ sections: OutlineSection[] }>(`/api/clients/${clientId}/writer/outline`, plan),
  writeSection: (
    clientId: string,
    contentId: string,
    request: { sectionIndex: number; targetWords: number; mode: SectionEditMode; currentHtml: string; tone: WritingTone; audience: Audience },
  ) => apiClient.post<{ html: string }>(`/api/clients/${clientId}/content/${contentId}/section`, request),
};
