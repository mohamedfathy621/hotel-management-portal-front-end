import { useCallback, useState, type SetStateAction } from "react";

/**
 * One state object for a whole form, with per-field setters shaped like
 * React's Dispatch<SetStateAction<V>> so they plug straight into CommonInputField.
 *
 *   const { form, field, setForm, reset } = useFormState({ name: "", price: 0 });
 *   <CommonInputField type="text" value={form.name} setValue={field("name")} ... />
 */
export function useFormState<T extends object>(initial: T) {
  const [form, setForm] = useState<T>(initial);

  const field = useCallback(
    <K extends keyof T>(key: K) =>
      (action: SetStateAction<T[K]>) =>
        setForm((previous) => ({
          ...previous,
          [key]:
            typeof action === "function"
              ? (action as (value: T[K]) => T[K])(previous[key])
              : action,
        })),
    [],
  );

  const reset = useCallback((next: T) => setForm(next), []);

  return { form, field, setForm, reset };
}
