import { ApiError, type ListQuery, type Paginated } from "../../Models/Api";

/** Simulated network latency for stub services (tests set it to 0). */
export const stubSettings = { latencyMs: 200 };

export function delay<T>(value: T, ms = stubSettings.latencyMs): Promise<T> {
  return new Promise((resolve) => setTimeout(() => resolve(structuredClone(value)), ms));
}

export function uuid(): string {
  return crypto.randomUUID();
}

export function nowIso(): string {
  return new Date().toISOString();
}

/** ISO date `days` from today (negative = past). */
export function daysFromNow(days: number): string {
  const date = new Date();
  date.setDate(date.getDate() + days);
  return date.toISOString();
}

/** Case-insensitive "contains" over several fields. Empty search matches everything. */
export function matchesSearch(search: string | undefined, ...fields: (string | undefined | null)[]) {
  if (!search) return true;
  const needle = search.toLowerCase();
  return fields.some((field) => field?.toLowerCase().includes(needle));
}

/** Same pagination maths as the back end (default limit 20). */
export function paginate<T>(items: T[], query: ListQuery = {}): Promise<Paginated<T>> {
  const page = query.page ?? 1;
  const limit = query.limit ?? 20;
  const start = (page - 1) * limit;
  return delay({
    items: items.slice(start, start + limit),
    meta: { page, limit, total: items.length, totalPages: Math.ceil(items.length / limit) },
  });
}

export function notFound(entity: string): never {
  throw new ApiError(404, `${entity} not found`);
}

export function conflict(message: string): never {
  throw new ApiError(409, message);
}

export function badRequest(message: string): never {
  throw new ApiError(400, message);
}

/** Finds by id or throws 404 like the back end. */
export function findOr404<T extends { id: string }>(items: T[], id: string, entity: string): T {
  return items.find((item) => item.id === id) ?? notFound(entity);
}
