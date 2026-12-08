import { useState } from "react";
import { usePagination } from "../Logic/services/paginationHelper";
import PaginationHandler from "./pagination-handler";
import LoadingSpinner from "../common-components/Loading-Spinner";
import { strings } from "../string";
import { colors } from "../color";

interface DataTableProps<T extends object> {
  headers: string[];
  dataKeys: Array<keyof T>;
  data: T[];
  noDataFound?: string;
  tableLabel: string;
}

function DataTable<T extends object>({
  headers,
  dataKeys,
  data,
  noDataFound = strings.noDataFound.en,
  tableLabel,
}: DataTableProps<T>) {
  const [loading] = useState<boolean>(true);
  const [error] = useState<boolean>(false);

  const { pagination, dispatch } = usePagination({
    page_index: 1,
    page_size: 10,
    total_count: 0,
    total_pages: 0,
  });

  const renderData = (data: unknown): string | number | undefined => {
    if (data instanceof Date) {
      return data.toLocaleDateString();
    } else if (typeof data === "string" || typeof data === "number") {
      return data;
    }
    return undefined;
  };
  return (
    <>
      <div className={`p-6 border ${colors.dataTable.container} rounded-xl flex flex-col`}>
        {loading ? (
          <div className="w-full flex items-center justify-center h-full pt-6">
            <LoadingSpinner></LoadingSpinner>
          </div>
        ) : error ? (
          <p className={`text-sm ${colors.dataTable.error}`}>
            {strings.loadMembersError.en}
          </p>
        ) : (
          <>
            <h1 className={`text-xl ${colors.dataTable.title} font-semibold mb-6`}>
              {tableLabel}
            </h1>
            {data.length == 0 ? (
              <p className={`text-sm ${colors.dataTable.emptyText} text-center py-6`}>
                {noDataFound}
              </p>
            ) : (
              <div className={`mb-6 overflow-x-scroll rounded-2xl border ${colors.dataTable.tableBorder}`}>
                <table className={`max-w-full min-w-full text-left text-sm ${colors.dataTable.tableText}`}>
                  <thead className={colors.dataTable.header}>
                    <tr className={`divide-x ${colors.dataTable.divider}`}>
                      {headers.map((header, ind) => (
                        <th
                          className="px-4 py-2 font-normal"
                          key={header + "-" + ind}
                        >
                          {header}
                        </th>
                      ))}
                    </tr>
                  </thead>

                  <tbody className={`divide-y ${colors.dataTable.divider}`}>
                    {data.map((d) => (
                      <tr className={`divide-x ${colors.dataTable.divider} cursor-pointer ${colors.dataTable.rowHover}`}>
                        {dataKeys.map((k) => (
                          <td className="px-4 py-2">{renderData(d[k])}</td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
            <PaginationHandler
              pagination={pagination}
              dispatch={dispatch}
            ></PaginationHandler>
          </>
        )}
      </div>
    </>
  );
}
export default DataTable;
