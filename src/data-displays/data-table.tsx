import { useState } from "react";
import { usePagination } from "../Logic/services/paginationHelper";
import PaginationHandler from "./pagination-handler";
import LoadingSpinner from "../common-components/Loading-Spinner";
import { strings } from "../string";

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
  const [loading, SetLoading] = useState<boolean>(true);
  const [error, SetError] = useState<boolean>(false);

  const { pagination, dispatch } = usePagination({
    page_index: 1,
    page_size: 10,
    total_count: 0,
    total_pages: 0,
  });

  const renderData = (data: any): string | number | undefined => {
    if (data instanceof Date) {
      return data.toLocaleDateString();
    } else if (typeof data === "string" || typeof data === "number") {
      return data;
    }
    return undefined;
  };
  return (
    <>
      <div className="p-6 bg-white border border-slate-600 rounded-xl flex flex-col">
        {loading ? (
          <div className="w-full flex items-center justify-center h-full pt-6">
            <LoadingSpinner></LoadingSpinner>
          </div>
        ) : error ? (
          <p className="text-sm text-rose-600">
            {strings.loadMembersError.en}
          </p>
        ) : (
          <>
            <h1 className="text-xl text-slate-800 font-semibold mb-6">
              {tableLabel}
            </h1>
            {data.length == 0 ? (
              <p className="text-sm text-slate-600 text-center py-6">
                {noDataFound}
              </p>
            ) : (
              <div className="mb-6 overflow-x-scroll rounded-2xl border border-slate-300">
                <table className="max-w-full min-w-full text-left text-sm text-slate-600">
                  <thead className="bg-slate-400">
                    <tr className="divide-x divide-slate-300">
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

                  <tbody className="divide-y divide-slate-300">
                    {data.map((d) => (
                      <tr className="divide-x divide-slate-300 cursor-pointer hover:bg-emerald-400">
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
