import { useReducer } from "react";
import type { PaginationMetaData } from "../../Models/CommonModels";

export type PaginationAction =
  | { type: "NEXT" }
  | { type: "PREVIOUS" }
  | { type: "SET_PAGE"; payload: number }
  | {
      type: "SET_METADATA";
      payload: Pick<PaginationMetaData, "total_count" | "total_pages">;
    };

const paginationReducer = (
  state: PaginationMetaData,
  action: PaginationAction,
): PaginationMetaData => {
  switch (action.type) {
    case "NEXT":
      return {
        ...state,
        page_index: Math.min(state.page_index + 1, Math.max(state.total_pages, 1)),
      };

    case "PREVIOUS":
      return {
        ...state,
        page_index: Math.max(state.page_index - 1, 1),
      };

    case "SET_PAGE":
      return {
        ...state,
        page_index: Math.min(
          Math.max(action.payload, 1),
          Math.max(state.total_pages, 1),
        ),
      };
    case "SET_METADATA":
      return {
        ...state,
        total_count: action.payload.total_count,
        total_pages: action.payload.total_pages,
      };
    default:
      return state;
  }
};

export const usePagination = (initialState: PaginationMetaData) => {
  const [pagination, dispatch] = useReducer(paginationReducer, initialState);

  return {
    pagination,
    dispatch,
  };
};
