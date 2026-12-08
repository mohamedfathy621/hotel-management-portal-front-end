import { useCallback, useState } from "react";
import { useAppDispatch } from "../../hooks";
import { pushNotification } from "../../interface-slices/notification-slice";
import { errorMessage } from "../../Models/Api";

interface RunOptions {
  /** Toast shown on success. */
  success?: string;
  /** Also toast the error (the message is always kept in `error`). Default false. */
  toastError?: boolean;
}

/**
 * Runs a service call with `running` / `error` state and optional success toast.
 *
 *   const save = useAsyncAction();
 *   const ok = await save.run(() => branchService.create(form), { success: "Branch created" });
 *   if (ok !== undefined) close();
 */
export function useAsyncAction() {
  const dispatch = useAppDispatch();
  const [running, setRunning] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const run = useCallback(
    async <R>(action: () => Promise<R>, options: RunOptions = {}): Promise<R | undefined> => {
      setRunning(true);
      setError(null);
      try {
        const result = await action();
        if (options.success) dispatch(pushNotification("success", options.success));
        return result;
      } catch (e) {
        const message = errorMessage(e);
        setError(message);
        if (options.toastError) dispatch(pushNotification("error", message));
        return undefined;
      } finally {
        setRunning(false);
      }
    },
    [dispatch],
  );

  const reset = useCallback(() => setError(null), []);

  return { run, running, error, reset };
}
