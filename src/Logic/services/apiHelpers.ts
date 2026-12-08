import type { ISendRequest } from "../interfaces/ISendRequests";
import type { ApiResponse, Paginated } from "../../Models/Api";
import { buildQuery } from "./query";

/**
 * Thin typed wrappers over ISendRequest that unwrap the back-end envelope.
 * Every real service uses these, so the envelope handling lives in one place.
 */
export function createApi(sendRequest: ISendRequest) {
  return {
    async get<T>(url: string, query?: object): Promise<T> {
      const response = await sendRequest.sendRestAPIRequest<ApiResponse<T>>(
        "GET",
        url + buildQuery(query),
      );
      return response.data.data;
    },

    async list<T>(url: string, query?: object): Promise<Paginated<T>> {
      const response = await sendRequest.sendRestAPIRequest<ApiResponse<T[]>>(
        "GET",
        url + buildQuery(query),
      );
      const items = response.data.data ?? [];
      return {
        items,
        meta: response.data.meta ?? {
          page: 1,
          limit: items.length,
          total: items.length,
          totalPages: 1,
        },
      };
    },

    async post<T>(url: string, body?: unknown): Promise<T> {
      const response = await sendRequest.sendRestAPIRequest<ApiResponse<T>>("POST", url, body);
      return response.data.data;
    },

    async patch<T>(url: string, body?: unknown): Promise<T> {
      const response = await sendRequest.sendRestAPIRequest<ApiResponse<T>>("PATCH", url, body);
      return response.data.data;
    },

    async delete<T = unknown>(url: string): Promise<T> {
      const response = await sendRequest.sendRestAPIRequest<ApiResponse<T>>("DELETE", url);
      return response.data.data;
    },
  };
}

export type Api = ReturnType<typeof createApi>;
