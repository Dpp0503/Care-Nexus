import { cn } from "../../lib/utils";

/**
 * SkeletonPulse — animated placeholder for loading states
 */
function SkeletonPulse({ className }) {
  return (
    <div
      className={cn("animate-pulse rounded-md bg-slate-200", className)}
    />
  );
}

/**
 * CardSkeleton — mimics a stats card during loading
 */
export function CardSkeleton() {
  return (
    <div className="rounded-xl border border-slate-100 bg-white p-5 shadow-sm">
      <SkeletonPulse className="h-4 w-24 mb-3" />
      <SkeletonPulse className="h-8 w-16 mb-2" />
      <SkeletonPulse className="h-3 w-32" />
    </div>
  );
}

/**
 * TableSkeleton — mimics a data table during loading
 */
export function TableSkeleton({ rows = 5, cols = 4 }) {
  return (
    <div className="rounded-xl border border-slate-100 bg-white overflow-hidden shadow-sm">
      {/* Header */}
      <div className="flex gap-4 border-b border-slate-100 px-5 py-3 bg-slate-50">
        {Array.from({ length: cols }).map((_, i) => (
          <SkeletonPulse key={i} className="h-3.5 flex-1" />
        ))}
      </div>
      {/* Rows */}
      {Array.from({ length: rows }).map((_, rowIdx) => (
        <div
          key={rowIdx}
          className="flex gap-4 items-center px-5 py-4 border-b border-slate-50 last:border-0"
        >
          {Array.from({ length: cols }).map((_, colIdx) => (
            <SkeletonPulse
              key={colIdx}
              className={cn("h-4 flex-1", colIdx === 0 && "w-32 flex-none")}
            />
          ))}
        </div>
      ))}
    </div>
  );
}

/**
 * PageSkeleton — full page loading state with header + table
 */
export function PageSkeleton({ cards = 0, tableRows = 5, tableCols = 4 }) {
  return (
    <div className="space-y-6">
      {/* Optional KPI cards */}
      {cards > 0 && (
        <div className={`grid gap-4 grid-cols-${cards}`}>
          {Array.from({ length: cards }).map((_, i) => (
            <CardSkeleton key={i} />
          ))}
        </div>
      )}
      {/* Page title area */}
      <div className="flex items-center justify-between">
        <div className="space-y-2">
          <SkeletonPulse className="h-6 w-48" />
          <SkeletonPulse className="h-4 w-64" />
        </div>
        <SkeletonPulse className="h-9 w-28 rounded-lg" />
      </div>
      <TableSkeleton rows={tableRows} cols={tableCols} />
    </div>
  );
}

export default SkeletonPulse;
