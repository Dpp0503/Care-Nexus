import { useEffect, useState } from "react";
import { toast } from "sonner";
import { Check, X } from "lucide-react";
import { motion } from "framer-motion";

import getPendingRoleRequests from "../../../axios/Admin/RoleRequest/getPendingRoleRequests";
import getAllRoleRequests from "../../../axios/Admin/RoleRequest/getAllRoleRequests";
import reviewRoleRequest from "../../../axios/Admin/RoleRequest/reviewRoleRequest";
import { AppShell } from "../../shared/AppShell.jsx";
import { adminNavItems } from "../../shared/navConfigs.js";
import { StatusBadge } from "../../shared/StatusBadge.jsx";
import { DataTable } from "../../shared/DataTable.jsx";
import { EmptyState, ErrorState } from "../../shared/EmptyState.jsx";
import { TableSkeleton } from "../../shared/Skeletons.jsx";
import { ConfirmDialog } from "../../shared/ConfirmDialog.jsx";

export const RoleRequestsList = () => {
  const [requests,   setRequests]   = useState([]);
  const [isLoading,  setIsLoading]  = useState(true);
  const [error,      setError]      = useState("");
  const [viewMode,   setViewMode]   = useState("PENDING");
  const [pending,    setPending]    = useState(null);  // { id, status }
  const [reviewing,  setReviewing]  = useState(false);

  const fetchRequests = async () => {
    setIsLoading(true);
    setError("");
    try {
      const res = viewMode === "PENDING"
        ? await getPendingRoleRequests()
        : await getAllRoleRequests();
      if (res.status === 200) setRequests(res.data || []);
    } catch (err) {
      setError(err.response?.data || err.message || "Failed to fetch requests.");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => { fetchRequests(); }, [viewMode]);

  const openReview = (id, status) => setPending({ id, status });

  const handleReview = async () => {
    if (!pending) return;
    setReviewing(true);
    try {
      const res = await reviewRoleRequest({ requestId: pending.id, status: pending.status });
      if (res.status === 200) {
        toast.success(`Request ${pending.status === "APPROVED" ? "approved" : "rejected"}.`);
        fetchRequests();
      } else {
        toast.error("Failed to review request.");
      }
    } catch (err) {
      toast.error(err.response?.data || err.message || "Failed to review request.");
    } finally {
      setReviewing(false);
      setPending(null);
    }
  };

  const columns = [
    {
      key: "id",
      header: "ID",
      sortable: true,
      render: (val) => <span className="font-semibold text-slate-900">#{val}</span>,
    },
    {
      key: "username",
      header: "Username",
      render: (val) => <span className="font-medium text-slate-800">{val}</span>,
    },
    { key: "requestedRole", header: "Role Requested", sortable: true },
    {
      key: "status",
      header: "Status",
      sortable: true,
      render: (val) => <StatusBadge status={val} type="role_request" />,
    },
    {
      key: "createdAt",
      header: "Submitted",
      render: (val) => val
        ? new Date(val).toLocaleDateString("en-IN", { year: "numeric", month: "short", day: "numeric" })
        : "—",
    },
    {
      key: "id",
      header: "Actions",
      render: (_val, row) => {
        if (row.status !== "PENDING") {
          return <span className="text-xs text-slate-400">—</span>;
        }
        return (
          <div className="flex items-center gap-1.5">
            <button
              onClick={() => openReview(row.id, "APPROVED")}
              className="flex items-center gap-1 rounded-md bg-green-50 border border-green-200 px-2.5 py-1.5 text-xs font-medium text-green-700 hover:bg-green-100 transition-colors"
            >
              <Check className="h-3.5 w-3.5" />
              Approve
            </button>
            <button
              onClick={() => openReview(row.id, "REJECTED")}
              className="flex items-center gap-1 rounded-md bg-red-50 border border-red-200 px-2.5 py-1.5 text-xs font-medium text-red-600 hover:bg-red-100 transition-colors"
            >
              <X className="h-3.5 w-3.5" />
              Reject
            </button>
          </div>
        );
      },
    },
  ];

  return (
    <AppShell
      navItems={adminNavItems}
      brand="CareNexus"
      breadcrumb={[
        { label: "Admin",          path: "/home/admin" },
        { label: "Role Requests"                       },
      ]}
    >
      <div className="space-y-5">
        <div className="flex items-center justify-between flex-wrap gap-3">
          <div>
            <h1 className="text-xl font-bold text-slate-900">Role Requests</h1>
            <p className="text-sm text-slate-500 mt-0.5">Review and approve role change requests from users</p>
          </div>
          <div className="flex rounded-lg border border-slate-200 overflow-hidden bg-white">
            {["PENDING", "ALL"].map((mode) => (
              <button
                key={mode}
                onClick={() => setViewMode(mode)}
                className={`px-4 py-2 text-sm font-medium transition-colors ${
                  viewMode === mode
                    ? "bg-primary text-white"
                    : "text-slate-600 hover:bg-slate-50"
                }`}
              >
                {mode === "PENDING" ? "Pending" : "All History"}
              </button>
            ))}
          </div>
        </div>

        {isLoading && <TableSkeleton rows={5} cols={6} />}
        {!isLoading && error && <ErrorState message={error} onRetry={fetchRequests} />}
        {!isLoading && !error && requests.length === 0 && (
          <EmptyState
            type="generic"
            title={viewMode === "PENDING" ? "No pending requests" : "No requests found"}
            message={viewMode === "PENDING"
              ? "All role change requests have been reviewed."
              : "No role requests have been submitted yet."}
          />
        )}
        {!isLoading && !error && requests.length > 0 && (
          <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.25 }}>
            <DataTable columns={columns} data={requests} />
          </motion.div>
        )}
      </div>

      <ConfirmDialog
        open={!!pending}
        onOpenChange={(v) => { if (!v) setPending(null); }}
        title={`${pending?.status === "APPROVED" ? "Approve" : "Reject"} role request?`}
        description={`Request #${pending?.id} will be marked as ${pending?.status}.`}
        confirmText={pending?.status === "APPROVED" ? "Approve" : "Reject"}
        variant={pending?.status === "APPROVED" ? "info" : "danger"}
        onConfirm={handleReview}
        loading={reviewing}
      />
    </AppShell>
  );
};

export default RoleRequestsList;
