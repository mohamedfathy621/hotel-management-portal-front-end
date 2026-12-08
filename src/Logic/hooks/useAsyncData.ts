import { useCallback, useEffect, useRef, useState } from "react";
import { errorMessage } from "../../Models/Api";

/**
 * Loads data once per `key` (re-runs when the key string changes, or on reload()).
 *
 *   const branch = useAsyncData(() => branchService.getById(id), id);
 */
export function useAsyncData<T>(loader: () => Promise<T>, key: string = "") {
  const [data, setData] = useState<T | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [reloadToken, setReloadToken] = useState(0);
  const loaderRef = useRef(loader);
  useEffect(() => {
    loaderRef.current = loader;
  });

  useEffect(() => {
    let cancelled = false;
    loaderRef
      .current()
      .then((result) => {
        if (!cancelled) {
          setData(result);
          setError(null);
        }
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
  }, [key, reloadToken]);

  const reload = useCallback(() => {
    setLoading(true);
    setReloadToken((token) => token + 1);
  }, []);

  return { data, setData, loading, error, reload };
}
