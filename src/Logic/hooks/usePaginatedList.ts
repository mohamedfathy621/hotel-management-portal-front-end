import { useCallback, useEffect, useRef, useState } from "react";
import { usePagination } from "../services/paginationHelper";
import { errorMessage, type ListQuery, type Paginated } from "../../Models/Api";

/**
 * Loads a paginated list from any service method and keeps it in sync with the page and filters.
 *
 *   const list = usePaginatedList(branchService.list, { search }, 10);
 *   <DataTable data={list.items} loading={list.loading} error={list.error}
 *              pagination={list.pagination} dispatch={list.dispatch} ... />
 *   list.reload() after a create / update / delete.
 *
 * Changing `filters` (compared by value) jumps back to page 1.
 */
export function usePaginatedList<T, F extends object = object>(
  fetcher: (query: F & ListQuery) => Promise<Paginated<T>>,
  filters: F = {} as F,
  pageSize = 10,
) {
  const { pagination, dispatch } = usePagination({
    page_index: 1,
    page_size: pageSize,
    total_count: 0,
    total_pages: 0,
  });
  const [items, setItems] = useState<T[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [reloadToken, setReloadToken] = useState(0);

  const fetcherRef = useRef(fetcher);
  useEffect(() => {
    fetcherRef.current = fetcher;
  });

  const filtersKey = JSON.stringify(filters);
  const previousFiltersKey = useRef(filtersKey);
  const page = pagination.page_index;

  useEffect(() => {
    if (previousFiltersKey.current !== filtersKey && page !== 1) {
      previousFiltersKey.current = filtersKey;
      dispatch({ type: "SET_PAGE", payload: 1 });
      return;
    }
    previousFiltersKey.current = filtersKey;

    let cancelled = false;
    setLoading(true);
    setError(null);
    fetcherRef
      .current({ ...(JSON.parse(filtersKey) as F), page, limit: pageSize })
      .then((result) => {
        if (cancelled) return;
        setItems(result.items);
        dispatch({
          type: "SET_METADATA",
          payload: { total_count: result.meta.total, total_pages: result.meta.totalPages },
        });
      })
      .catch((e: unknown) => {
        if (!cancelled) setError(errorMessage(e));
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [filtersKey, page, pageSize, reloadToken, dispatch]);

  const reload = useCallback(() => setReloadToken((token) => token + 1), []);

  return { items, setItems, loading, error, reload, pagination, dispatch };
}
