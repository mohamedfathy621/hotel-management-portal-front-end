import axios, { AxiosError, type AxiosInstance } from "axios";
import type { HttpMethod, ISendRequest } from "../interfaces/ISendRequests";
import { API_URL } from "../config";
import { ApiError } from "../../Models/Api";
import { tokenStorage } from "./tokenStorage";
import { sessionEvents } from "./sessionEvents";

const AUTH_ENDPOINTS = ["/auth/login", "/auth/refresh", "/auth/logout"];

function toApiError(error: unknown): ApiError {
  if (error instanceof ApiError) return error;
  if (error instanceof AxiosError) {
    const body = error.response?.data as
      | { message?: string; details?: unknown }
      | undefined;
    return new ApiError(
      error.response?.status ?? 0,
      body?.message ?? error.message ?? "Network error",
      body?.details,
    );
  }
  return new ApiError(0, error instanceof Error ? error.message : "Unknown error");
}

/**
 * Real ISendRequest: axios with the API base URL, the bearer token, and one silent
 * token refresh + retry on 401. The only place in the app that imports axios.
 */
export default class Axios implements ISendRequest {
  private client: AxiosInstance;
  private refreshing: Promise<boolean> | null = null;

  constructor() {
    this.client = axios.create({ baseURL: API_URL });
  }

  async sendRestAPIRequest<T>(
    requestType: HttpMethod,
    url: string,
    body?: unknown,
  ): Promise<{ status: number; data: T }> {
    try {
      return await this.request<T>(requestType, url, body);
    } catch (error) {
      const isAuthCall = AUTH_ENDPOINTS.some((path) => url.startsWith(path));
      const unauthorized =
        error instanceof AxiosError && error.response?.status === 401;
      if (!unauthorized || isAuthCall || !tokenStorage.getRefreshToken()) {
        throw toApiError(error);
      }
      if (await this.refreshTokens()) {
        try {
          return await this.request<T>(requestType, url, body);
        } catch (retryError) {
          throw toApiError(retryError);
        }
      }
      sessionEvents.emitExpired();
      throw toApiError(error);
    }
  }

  private async request<T>(method: HttpMethod, url: string, body?: unknown) {
    const token = tokenStorage.getAccessToken();
    const response = await this.client.request<T>({
      method,
      url,
      data: body,
      headers: token ? { Authorization: `Bearer ${token}` } : undefined,
    });
    return { status: response.status, data: response.data };
  }

  /** Concurrent 401s share one refresh call. */
  private refreshTokens(): Promise<boolean> {
    if (!this.refreshing) {
      this.refreshing = this.client
        .post<{ data: { accessToken: string; refreshToken: string } }>(
          "/auth/refresh",
          { refreshToken: tokenStorage.getRefreshToken() },
        )
        .then((response) => {
          tokenStorage.setTokens(response.data.data);
          return true;
        })
        .catch(() => {
          tokenStorage.clear();
          return false;
        })
        .finally(() => {
          this.refreshing = null;
        });
    }
    return this.refreshing;
  }
}
