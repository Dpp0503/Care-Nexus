import { useState, useMemo } from "react";
import { ChevronUp, ChevronDown, ChevronsUpDown } from "lucide-react";
import { cn } from "../../lib/utils";

/**
 * DataTable — basic sortable table
 *
 * @param {Array}  columns  - [{ key, header, render?, sortable?, className? }]
 * @param {Array}  data     - array of row objects
 * @param {string} className
 *
 * Column shape:
 *   key:       string key into each data row
 *   header:    string column header label
 *   render:    optional (value, row) => ReactNode
 *   sortable:  boolean (default false)
 *   className: td className
 */
export function DataTable({ columns = [], data = [], className }) {
  const [sortKey, setSortKey] = useState(null);
  const [sortDir, setSortDir] = useState("asc");   // "asc" | "desc"

  const handleSort = (key) => {
    if (sortKey === key) {
      setSortDir((d) => (d === "asc" ? "desc" : "asc"));
    } else {
      setSortKey(key);
      setSortDir("asc");
    }
  };

  const sorted = useMemo(() => {
    if (!sortKey) return data;
    return [...data].sort((a, b) => {
      const av = a[sortKey] ?? "";
      const bv = b[sortKey] ?? "";
      if (typeof av === "number" && typeof bv === "number") {
        return sortDir === "asc" ? av - bv : bv - av;
      }
      const cmp = String(av).localeCompare(String(bv));
      return sortDir === "asc" ? cmp : -cmp;
    });
  }, [data, sortKey, sortDir]);

  return (
    <div className={cn("w-full overflow-x-auto rounded-xl border border-slate-100 bg-white shadow-sm cn-table-responsive", className)}>
      <table className="w-full text-sm">
        <thead>
          <tr className="border-b border-slate-100 bg-slate-50/70">
            {columns.map((col) => (
              <th
                key={col.key}
                scope="col"
                className={cn(
                  "px-5 py-3.5 text-left text-xs font-semibold uppercase tracking-wider text-slate-500 whitespace-nowrap",
                  col.sortable && "cursor-pointer select-none hover:text-slate-700",
                  col.headerClassName
                )}
                onClick={() => col.sortable && handleSort(col.key)}
                aria-sort={
                  col.sortable && sortKey === col.key
                    ? sortDir === "asc" ? "ascending" : "descending"
                    : undefined
                }
              >
                <span className="inline-flex items-center gap-1.5">
                  {col.header}
                  {col.sortable && (
                    <span className="text-slate-300">
                      {sortKey === col.key ? (
                        sortDir === "asc" ? (
                          <ChevronUp className="h-3.5 w-3.5 text-slate-500" />
                        ) : (
                          <ChevronDown className="h-3.5 w-3.5 text-slate-500" />
                        )
                      ) : (
                        <ChevronsUpDown className="h-3.5 w-3.5" />
                      )}
                    </span>
                  )}
                </span>
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-50">
          {sorted.map((row, rowIdx) => (
            <tr
              key={row.id ?? rowIdx}
              className="hover:bg-slate-50/50 transition-colors"
            >
              {columns.map((col) => (
                <td
                  key={col.key}
                  data-label={col.header}
                  className={cn(
                    "px-5 py-4 text-slate-700 align-middle",
                    col.className
                  )}
                >
                  {col.render
                    ? col.render(row[col.key], row)
                    : row[col.key] ?? "—"}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export default DataTable;
