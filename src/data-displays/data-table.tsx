import type { Dispatch, ReactNode } from "react";
import type { PaginationMetaData } from "../Models/CommonModels";
import type { PaginationAction } from "../Logic/services/paginationHelper";
import PaginationHandler from "./pagination-handler";
import LoadingSpinner from "../common-components/Loading-Spinner";
import { strings } from "../string";
import { colors } from "../color";

export interface DataTableColumn<T> {
  header: string;
  /** Plain value column (Date → locale date, string/number as is). */
  key?: keyof T;
  /** Custom cell; wins over `key`. */
  render?: (row: T) => ReactNode;
  className?: string;
}

interface DataTableProps<T> {
  columns: DataTableColumn<T>[];
  data: T[];
  rowKey: (row: T) => string;
  tableLabel?: string;
  /** Rendered at the right of the title row (e.g. a "Create" button). */
  headerActions?: ReactNode;
  loading?: boolean;
  /** Error message; shows instead of the table. */
  error?: string | null;
  noDataFound?: string;
  /** Pass both (from usePagination / usePaginatedList) to show the pager. */
  pagination?: PaginationMetaData;
  dispatch?: Dispatch<PaginationAction>;
  onRowClick?: (row: T) => void;
}

const renderValue = (value: unknown): ReactNode => {
  if (value instanceof Date) return value.toLocaleDateString();
  if (typeof value === "string" || typeof value === "number") return value;
  return null;
};

/** Card with a title, a table and an optional pager. Fully controlled by its props. */
function DataTable<T>({
  columns,
  data,
  rowKey,
  tableLabel,
  headerActions,
  loading = false,
  error = null,
  noDataFound = strings.noDataFound.en,
  pagination,
  dispatch,
  onRowClick,
}: DataTableProps<T>) {
  return (
    <div className={`p-6 border ${colors.dataTable.container} rounded-xl flex flex-col gap-6 min-w-0`}>
      {(tableLabel || headerActions) && (
        <div className="flex flex-row flex-wrap items-center gap-4">
          {tableLabel && (
            <h1 className={`text-xl ${colors.dataTable.title} font-semibold`}>
              {tableLabel}
            </h1>
          )}
          {headerActions && (
            <div className="ml-auto flex flex-row gap-3">{headerActions}</div>
          )}
        </div>
      )}
      {loading ? (
        <div className="w-full flex items-center justify-center h-full py-6">
          <LoadingSpinner></LoadingSpinner>
        </div>
      ) : error ? (
        <p className={`text-sm ${colors.dataTable.error}`}>{error}</p>
      ) : data.length === 0 ? (
        <p className={`text-sm ${colors.dataTable.emptyText} text-center py-6`}>
          {noDataFound}
        </p>
      ) : (
        <div className={`overflow-x-auto rounded-2xl border ${colors.dataTable.tableBorder}`}>
          <table className={`max-w-full min-w-full text-left text-sm ${colors.dataTable.tableText}`}>
            <thead className={colors.dataTable.header}>
              <tr className={`divide-x ${colors.dataTable.divider}`}>
                {columns.map((column, ind) => (
                  <th
                    className="px-4 py-2 font-normal whitespace-nowrap"
                    key={column.header + "-" + ind}
                  >
                    {column.header}
                  </th>
                ))}
              </tr>
            </thead>

            <tbody className={`divide-y ${colors.dataTable.divider}`}>
              {data.map((row) => (
                <tr
                  key={rowKey(row)}
                  onClick={onRowClick ? () => onRowClick(row) : undefined}
                  className={`divide-x ${colors.dataTable.divider} ${onRowClick ? `cursor-pointer ${colors.dataTable.rowHover}` : ""}`}
                >
                  {columns.map((column, ind) => (
                    <td
                      key={column.header + "-" + ind}
                      className={`px-4 py-2 ${column.className ?? ""}`}
                    >
                      {column.render
                        ? column.render(row)
                        : column.key !== undefined
                          ? renderValue(row[column.key])
                          : null}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      {pagination && dispatch && pagination.total_pages > 1 && !error && (
        <PaginationHandler
          pagination={pagination}
          dispatch={dispatch}
        ></PaginationHandler>
      )}
    </div>
  );
}
export default DataTable;
