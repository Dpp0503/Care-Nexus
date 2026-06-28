import { AlertCircle, RefreshCw, CalendarX, FileX, ShieldX, Receipt } from "lucide-react";
import { cn } from "../../lib/utils";

const iconMap = {
  appointments: CalendarX,
  bills:        Receipt,
  insurance:    ShieldX,
  generic:      FileX,
  error:        AlertCircle,
};

/**
 * EmptyState — shown when a list has no data
 *
 * @param {string} type       - "appointments" | "bills" | "insurance" | "generic"
 * @param {string} title      - Main heading
 * @param {string} message    - Supporting text
 * @param {React.ReactNode} action - Optional CTA button
 */
export function EmptyState({ type = "generic", title, message, action, className }) {
  const Icon = iconMap[type] || iconMap.generic;

  return (
    <div
      className={cn(
        "flex flex-col items-center justify-center py-16 px-8 text-center",
        className
      )}
    >
      <div className="mb-5 flex h-16 w-16 items-center justify-center rounded-2xl bg-slate-100">
        <Icon className="h-7 w-7 text-slate-400" strokeWidth={1.5} />
      </div>
      <h3 className="mb-1.5 text-base font-semibold text-slate-800">
        {title || "Nothing here yet"}
      </h3>
      <p className="max-w-xs text-sm text-slate-500 leading-relaxed">
        {message || "When data appears, it will show up here."}
      </p>
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}

/**
 * ErrorState — shown when an API call fails
 */
export function ErrorState({ message, onRetry, className }) {
  return (
    <div
      className={cn(
        "flex flex-col items-center justify-center py-14 px-8 text-center",
        className
      )}
    >
      <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-red-50">
        <AlertCircle className="h-6 w-6 text-red-500" strokeWidth={1.5} />
      </div>
      <h3 className="mb-1 text-base font-semibold text-slate-800">Something went wrong</h3>
      <p className="max-w-xs text-sm text-slate-500 mb-5">
        {message || "We couldn't load this data. Check your connection and try again."}
      </p>
      {onRetry && (
        <button
          onClick={onRetry}
          className="inline-flex items-center gap-2 rounded-lg bg-slate-100 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-200 transition-colors"
        >
          <RefreshCw className="h-4 w-4" />
          Try again
        </button>
      )}
    </div>
  );
}

export default EmptyState;
