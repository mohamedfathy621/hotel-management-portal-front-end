import type { Dispatch } from "react";
import type { PaginationMetaData } from "../Models/CommonModels";
import type { PaginationAction } from "../Logic/services/paginationHelper";
import CommonButton from "../common-components/common-button";
import { strings } from "../string";
import { colors } from "../color";

interface PaginationHandlerProps {
  /** The pagination state from `usePagination`. */
  pagination: PaginationMetaData;
  /** The `dispatch` from `usePagination`. */
  dispatch: Dispatch<PaginationAction>;
}

/** Previous / page numbers / Next bar shown under a paginated list. */
function PaginationHandler({ pagination, dispatch }: PaginationHandlerProps) {
  return (
    <div className="w-full flex flex-row">
      <CommonButton
        type="cancel"
        onClick={() => {
          dispatch({ type: "PREVIOUS" });
        }}
        size="basic"
        disabled={pagination.page_index <= 1}
      >
        {strings.previous.en}
      </CommonButton>
      <div className="flex flex-row gap-3 m-auto">
        {Array.from(
          { length: pagination.total_pages },
          (_, ind) => ind + 1,
        ).map((num) => {
          return (
            <span
              key={num}
              className={`text-sm cursor-pointer hover:scale-y-110 transition-transform duration-300 ease-in-out py-1 px-2.5 ${
                pagination.page_index !== num
                  ? `${colors.pagination.page} font-normal`
                  : `${colors.pagination.activePage} font-semibold`
              }`}
              onClick={() => {
                dispatch({ type: "SET_PAGE", payload: num });
              }}
            >
              {num}
            </span>
          );
        })}
      </div>
      <div>
        <CommonButton
          type="secondary"
          onClick={() => {
            dispatch({ type: "NEXT" });
          }}
          size="basic"
          disabled={pagination.page_index >= pagination.total_pages}
        >
          {strings.next.en}
        </CommonButton>
      </div>
    </div>
  );
}

export default PaginationHandler;
