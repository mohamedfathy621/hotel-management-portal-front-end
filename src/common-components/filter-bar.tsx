import type { ReactNode } from "react";

/** Wrapping row for filter inputs above a table. Each child gets a fixed-width cell. */
function FilterBar({ children }: { children: ReactNode }) {
  return (
    <div className="flex flex-row flex-wrap items-end gap-4 mb-6 [&>*]:w-full sm:[&>*]:w-60 [&>*]:relative">
      {children}
    </div>
  );
}
export default FilterBar;
