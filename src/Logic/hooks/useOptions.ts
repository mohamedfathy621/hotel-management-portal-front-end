import appinjector from "../../DI";
import type { DropDownOption } from "../../common-components/drop-down-menu";
import { useAsyncData } from "./useAsyncData";

const branchService = appinjector.resolve("IBranchService");

/** Up to 100 branches as DropDownMenu options. Pass a different key to force a refresh. */
export function useBranchOptions(key = "branches") {
  const { data } = useAsyncData<DropDownOption[]>(
    () =>
      branchService
        .list({ limit: 100 })
        .then((result) => result.items.map((branch) => ({ id: branch.id, name: branch.name }))),
    key,
  );
  return data ?? [];
}

/** Picks the option with `id` (or null) — DropDownMenu wants the option object. */
export function optionById(options: DropDownOption[], id: string | null | undefined) {
  return options.find((option) => option.id === id) ?? null;
}
