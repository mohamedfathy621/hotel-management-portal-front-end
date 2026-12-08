type QueryValue = string | number | boolean | Date | null | undefined;

/** Builds "?a=1&b=x" from an object, skipping null/undefined/"" values. Dates become ISO strings. */
export function buildQuery(params: object = {}): string {
  const search = new URLSearchParams();
  Object.entries(params as Record<string, QueryValue>).forEach(([key, value]) => {
    if (value === undefined || value === null || value === "") return;
    search.append(key, value instanceof Date ? value.toISOString() : String(value));
  });
  const query = search.toString();
  return query ? `?${query}` : "";
}
