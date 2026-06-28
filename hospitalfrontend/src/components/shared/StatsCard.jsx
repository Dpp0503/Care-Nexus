import { cn } from "../../lib/utils";
import { TrendingUp, TrendingDown, Minus } from "lucide-react";

/**
 * StatsCard — KPI metric display used on dashboards
 *
 * @param {string}          title    - Metric label
 * @param {string|number}   value    - Main number/value
 * @param {string}          sub      - Secondary text (e.g. "2 overdue")
 * @param {LucideIcon}      icon     - Lucide icon component
 * @param {string}          color    - "teal" | "blue" | "green" | "orange" | "red" | "slate"
 * @param {boolean}         urgent   - Red highlight for attention items
 * @param {Function}        onClick  - Optional click handler
 */
export function StatsCard({ title, value, sub, icon: Icon, color = "slate", urgent = false, onClick }) {
  const colorMap = {
    teal:   { bg: "bg-teal-50",   icon: "bg-teal-100 text-teal-700",   text: "text-teal-700"   },
    blue:   { bg: "bg-blue-50",   icon: "bg-blue-100 text-blue-700",   text: "text-blue-700"   },
    green:  { bg: "bg-green-50",  icon: "bg-green-100 text-green-700",  text: "text-green-700"  },
    orange: { bg: "bg-orange-50", icon: "bg-orange-100 text-orange-700", text: "text-orange-700" },
    red:    { bg: "bg-red-50",    icon: "bg-red-100 text-red-700",    text: "text-red-700"    },
    slate:  { bg: "bg-slate-50",  icon: "bg-slate-100 text-slate-600",  text: "text-slate-700"  },
  };

  const c = colorMap[color] || colorMap.slate;
  const isUrgent = urgent && Number(value) > 0;

  return (
    <div
      role={onClick ? "button" : undefined}
      tabIndex={onClick ? 0 : undefined}
      onClick={onClick}
      onKeyDown={onClick ? (e) => e.key === "Enter" && onClick() : undefined}
      className={cn(
        "group relative rounded-xl border bg-white p-5 transition-all duration-200 overflow-hidden",
        isUrgent
          ? "border-red-200 shadow-sm shadow-red-100"
          : "border-slate-100 shadow-sm",
        onClick && "cursor-pointer hover:shadow-md hover:-translate-y-0.5"
      )}
    >
      {/* Subtle color accent in top-right corner */}
      <div
        className={cn(
          "absolute -top-6 -right-6 h-20 w-20 rounded-full opacity-40 transition-opacity group-hover:opacity-60",
          isUrgent ? "bg-red-100" : c.bg
        )}
      />

      <div className="relative flex items-start justify-between">
        <div className="min-w-0 flex-1">
          <p className="mb-2 text-xs font-medium uppercase tracking-wider text-slate-500">
            {title}
          </p>
          <p className={cn(
            "text-3xl font-bold leading-none",
            isUrgent ? "text-red-600" : "text-slate-900"
          )}>
            {value ?? "—"}
          </p>
          {sub && (
            <p className={cn(
              "mt-1.5 text-xs",
              isUrgent ? "text-red-500" : "text-slate-500"
            )}>
              {sub}
            </p>
          )}
        </div>

        {Icon && (
          <div className={cn(
            "flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-xl ml-3",
            isUrgent ? "bg-red-100 text-red-600" : c.icon
          )}>
            <Icon className="h-5 w-5" strokeWidth={1.75} />
          </div>
        )}
      </div>
    </div>
  );
}

export default StatsCard;
