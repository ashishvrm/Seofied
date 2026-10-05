import { apiClient } from '@/lib/http/ApiClient';

/** AI suggestions for keywords to track. */
export const keywordSuggestionsApi = {
  suggest: (clientId: string, focus?: string) => apiClient.post<{ keywords: string[] }>(`/api/clients/${clientId}/keywords/suggestions`, { focus }),
};
