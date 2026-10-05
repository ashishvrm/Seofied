import { apiClient } from '@/lib/http/ApiClient';

/** AI help for link-building outreach. */
export const outreachApi = {
  draftFollowUp: (clientId: string, prospectId: string) => apiClient.post<{ draft: string }>(`/api/clients/${clientId}/outreach/${prospectId}/follow-up`, {}),
};
