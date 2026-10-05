import type { OpportunityQuery } from '@/domain/opportunities/OpportunityQuery';
import { apiClient } from '@/lib/http/ApiClient';

export type OpportunityInterpretation = { query: OpportunityQuery; understoodAs: string[] };

/** AI understanding of plain-language keyword searches. */
export const opportunitiesApi = {
  interpret: (clientId: string, request: string, topics: readonly string[]) =>
    apiClient.post<OpportunityInterpretation>(`/api/clients/${clientId}/opportunities/interpret`, { request, topics }),
};
