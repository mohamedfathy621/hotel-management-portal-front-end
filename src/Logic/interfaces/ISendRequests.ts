export type HttpMethod = "GET" | "POST" | "PUT" | "PATCH" | "DELETE";

/**
 * The single gateway for every HTTP request in the app.
 * `url` is relative to API_URL (e.g. "/branches?page=1"); `data` is the raw response body
 * (the back-end envelope `{ success, data, meta? }`). Failures throw `ApiError`.
 */
export interface ISendRequest {
  sendRestAPIRequest<T>(
    requestType: HttpMethod,
    url: string,
    body?: unknown,
  ): Promise<{ status: number; data: T }>;
}
