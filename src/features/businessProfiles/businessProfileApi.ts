import type { ProfileWritingRequest, ProfileWritingResult } from '@/domain/businessProfiles/writingRequests';
import { apiClient } from '@/lib/http/ApiClient';

/** AI writing for business profiles. */
export const businessProfileApi = {
  write: (clientId: string, request: ProfileWritingRequest) =>
    apiClient.post<ProfileWritingResult>(`/api/clients/${clientId}/business-profiles/write`, request),
};
