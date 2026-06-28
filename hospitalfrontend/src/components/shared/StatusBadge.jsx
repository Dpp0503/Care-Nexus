import { cn } from "../../lib/utils";

// Status color maps — kept in one place so it's easy to update
const appointmentColors = {
  scheduled:       { bg: "bg-blue-50",   text: "text-blue-700",   dot: "bg-blue-500"   },
  pending_payment: { bg: "bg-orange-50", text: "text-orange-700", dot: "bg-orange-500" },
  completed:       { bg: "bg-green-50",  text: "text-green-700",  dot: "bg-green-500"  },
  cancelled:       { bg: "bg-red-50",    text: "text-red-700",    dot: "bg-red-500"    },
};

const billColors = {
  paid:    { bg: "bg-green-50",  text: "text-green-700",  dot: "bg-green-500"  },
  pending: { bg: "bg-orange-50", text: "text-orange-700", dot: "bg-orange-500" },
  overdue: { bg: "bg-red-50",    text: "text-red-700",    dot: "bg-red-500"    },
};

const insuranceColors = {
  active:   { bg: "bg-green-50",  text: "text-green-700",  dot: "bg-green-500"  },
  pending:  { bg: "bg-amber-50",  text: "text-amber-700",  dot: "bg-amber-500"  },
  rejected: { bg: "bg-red-50",    text: "text-red-700",    dot: "bg-red-500"    },
};

const salaryColors = {
  paid:    { bg: "bg-green-50",  text: "text-green-700",  dot: "bg-green-500"  },
  pending: { bg: "bg-orange-50", text: "text-orange-700", dot: "bg-orange-500" },
  unpaid:  { bg: "bg-red-50",    text: "text-red-700",    dot: "bg-red-500"    },
};

const roleRequestColors = {
  approved: { bg: "bg-green-50", text: "text-green-700", dot: "bg-green-500" },
  rejected: { bg: "bg-red-50",   text: "text-red-700",   dot: "bg-red-500"   },
  pending:  { bg: "bg-amber-50", text: "text-amber-700", dot: "bg-amber-500" },
};

function getColors(type, status) {
  const key = status?.toLowerCase().replace(" ", "_") || "";
  switch (type) {
    case "appointment":   return appointmentColors[key]  || appointmentColors.scheduled;
    case "bill":          return billColors[key]          || billColors.pending;
    case "insurance":     return insuranceColors[key]     || insuranceColors.pending;
    case "salary":        return salaryColors[key]        || salaryColors.pending;
    case "role_request":  return roleRequestColors[key]   || roleRequestColors.pending;
    default:              return { bg: "bg-slate-50", text: "text-slate-600", dot: "bg-slate-400" };
  }
}

function formatLabel(status) {
  if (!status) return "—";
  return status.replace(/_/g, " ").replace(/\b\w/g, c => c.toUpperCase());
}

/**
 * StatusBadge — used for appointments, bills, insurance, salary, role requests
 *
 * @param {string} status  - raw status string from API
 * @param {string} type    - "appointment" | "bill" | "insurance" | "salary" | "role_request"
 */
export function StatusBadge({ status, type, className }) {
  const colors = getColors(type, status);
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-medium",
        colors.bg,
        colors.text,
        className
      )}
    >
      <span className={cn("h-1.5 w-1.5 rounded-full flex-shrink-0", colors.dot)} />
      {formatLabel(status)}
    </span>
  );
}

export default StatusBadge;
