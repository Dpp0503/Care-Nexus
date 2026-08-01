import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "../ui/dialog";
import { Button } from "../ui/button";
import { AlertTriangle, Info } from "lucide-react";

/**
 * ConfirmDialog — replaces ALL window.confirm() calls
 *
 * Usage:
 *   const [open, setOpen] = useState(false);
 *   <ConfirmDialog
 *     open={open}
 *     onOpenChange={setOpen}
 *     title="Delete appointment?"
 *     description="This action cannot be undone."
 *     confirmText="Delete"
 *     variant="danger"
 *     onConfirm={handleDelete}
 *   />
 */
export function ConfirmDialog({
  open,
  onOpenChange,
  title,
  description,
  confirmText = "Confirm",
  cancelText = "Cancel",
  variant = "danger",   // "danger" | "warning" | "info"
  onConfirm,
  loading = false,
}) {
  const isDanger  = variant === "danger";
  const isWarning = variant === "warning";

  const iconBg   = isDanger ? "bg-red-50"    : isWarning ? "bg-amber-50"   : "bg-blue-50";
  const iconColor = isDanger ? "text-red-600" : isWarning ? "text-amber-600" : "text-blue-600";
  const Icon     = isDanger || isWarning ? AlertTriangle : Info;

  const confirmVariant = isDanger ? "destructive" : "default";
  const confirmClass   = isDanger
    ? "bg-red-600 hover:bg-red-700 text-white border-0"
    : isWarning
    ? "bg-amber-500 hover:bg-amber-600 text-white border-0"
    : "bg-primary hover:bg-primary/90 text-white border-0";

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent showCloseButton={false} className="max-w-sm">
        <DialogHeader>
          <div className="flex items-start gap-3">
            <div className={`flex h-9 w-9 flex-shrink-0 items-center justify-center rounded-lg ${iconBg}`}>
              <Icon className={`h-5 w-5 ${iconColor}`} strokeWidth={2} />
            </div>
            <div>
              <DialogTitle className="text-base font-semibold text-slate-900 leading-tight mb-1">
                {title}
              </DialogTitle>
              {description && (
                <DialogDescription className="text-sm text-slate-500 leading-relaxed">
                  {description}
                </DialogDescription>
              )}
            </div>
          </div>
        </DialogHeader>

        <DialogFooter className="flex flex-col-reverse sm:flex-row gap-2 mt-2">
          <Button
            variant="outline"
            onClick={() => onOpenChange(false)}
            disabled={loading}
            className="w-full sm:w-auto flex-1"
          >
            {cancelText}
          </Button>
          <Button
            className={`w-full sm:w-auto flex-1 ${confirmClass}`}
            onClick={onConfirm}
            disabled={loading}
          >
            {loading ? "Please wait…" : confirmText}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

/**
 * ApprovalDialog — used for insurance and role request approve/reject actions
 */
export function ApprovalDialog({
  open,
  onOpenChange,
  title,
  description,
  approveText = "Approve",
  rejectText = "Reject",
  onApprove,
  onReject,
  loading = false,
}) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent showCloseButton={false} className="max-w-sm">
        <DialogHeader>
          <DialogTitle className="text-base font-semibold text-slate-900">{title}</DialogTitle>
          {description && (
            <DialogDescription className="text-sm text-slate-500 mt-1">
              {description}
            </DialogDescription>
          )}
        </DialogHeader>

        <DialogFooter className="flex flex-col-reverse sm:flex-row gap-2 mt-2">
          <Button
            variant="outline"
            onClick={() => onOpenChange(false)}
            disabled={loading}
            className="w-full sm:w-auto"
          >
            Cancel
          </Button>
          <Button
            className="bg-red-600 hover:bg-red-700 text-white border-0 w-full sm:w-auto"
            onClick={onReject}
            disabled={loading}
          >
            {loading ? "…" : rejectText}
          </Button>
          <Button
            className="bg-green-600 hover:bg-green-700 text-white border-0 w-full sm:w-auto"
            onClick={onApprove}
            disabled={loading}
          >
            {loading ? "…" : approveText}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

export default ConfirmDialog;
