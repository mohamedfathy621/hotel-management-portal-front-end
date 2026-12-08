/** Pagination block returned by every list endpoint. */
export interface PaginationMeta {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

/** Envelope of every back-end response. */
export interface ApiResponse<T> {
  success: boolean;
  data: T;
  meta?: PaginationMeta;
  message?: string;
}

/** What list methods of every service return. */
export interface Paginated<T> {
  items: T[];
  meta: PaginationMeta;
}

/** Common list query (page is 1-based, limit max 100). */
export interface ListQuery {
  page?: number;
  limit?: number;
}

export interface ApiErrorDetail {
  location?: string;
  path?: string;
  message: string;
}

/** Normalised error thrown by ISendRequest implementations and stubs. */
export class ApiError extends Error {
  status: number;
  details?: unknown;

  constructor(status: number, message: string, details?: unknown) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.details = details;
  }
}

/** Human readable message for any thrown value. */
export function errorMessage(error: unknown): string {
  if (error instanceof ApiError) {
    if (Array.isArray(error.details) && error.details.length > 0) {
      const first = error.details[0] as ApiErrorDetail;
      if (first?.message) return `${error.message}: ${first.message}`;
    }
    return error.message;
  }
  if (error instanceof Error) return error.message;
  return String(error);
}
