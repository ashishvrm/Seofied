/** The JSON shape every API route returns. Shared by the server routes and the browser client. */
export type ApiSuccessEnvelope<T> = { data: T };

export type ApiErrorEnvelope = {
  error: { code: string; message: string; requestId?: string; details?: unknown };
};

export type ApiEnvelope<T> = ApiSuccessEnvelope<T> | ApiErrorEnvelope;

export const REQUEST_ID_HEADER = 'x-request-id';
