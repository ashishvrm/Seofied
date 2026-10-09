import type { ContentInsight, ContentInsightRequest } from '@/domain/content/contentInsights';
import type { WritingAssist } from '@/domain/content/writingAssist';
import { apiClient } from '@/lib/http/ApiClient';

export type GeneratedBrief = { outline: string[]; questions: string[]; targetWordCount: number };

const contentPath = (clientId: string, contentId: string) => `/api/clients/${clientId}/content/${contentId}`;

/** The AI writing endpoints for one content piece. */
export const contentWritingApi = {
  buildBrief: (clientId: string, contentId: string) => apiClient.post<GeneratedBrief>(`${contentPath(clientId, contentId)}/brief`, {}),
  writeFirstDraft: (clientId: string, contentId: string) => apiClient.post<{ html: string }>(`${contentPath(clientId, contentId)}/draft`, {}),
  assist: (clientId: string, contentId: string, assist: WritingAssist, draftText: string) =>
    apiClient.post<{ html: string }>(`${contentPath(clientId, contentId)}/assist`, { assist, draftText }),
  insights: (clientId: string, contentId: string, request: ContentInsightRequest) =>
    apiClient.post<ContentInsight>(`${contentPath(clientId, contentId)}/insights`, request),
};
