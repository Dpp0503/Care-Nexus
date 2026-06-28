import { useEffect, useState } from "react";
import { toast } from "sonner";
import { CheckCircle, XCircle, Ban } from "lucide-react";
import { motion } from "framer-motion";

import { getAllInsurances } from "../../../axios/Insurance/getAllInsurances";
import { adminUpdateInsurance } from "../../../axios/Insurance/adminUpdateInsurance";
import { AppShell } from "../../shared/AppShell.jsx";
import { adminNavItems } from "../../shared/navConfigs.js";
import { StatusBadge } from "../../shared/StatusBadge.jsx";
import { DataTable } from "../../shared/DataTable.jsx";
import { EmptyState, ErrorState } from "../../shared/EmptyState.jsx";
import { TableSkeleton } from "../../shared/Skeletons.jsx";
import { ConfirmDialog } from "../../shared/ConfirmDialog.jsx";

const AdminInsuranceList = () => {
  const [insurances,  setInsurances]  = useState([]);
  const [loading,     setLoading]     = useState(true);
  const [error,       setError]       = useState("");
  const [pending,     setPending]     = useState(null);   // { ins, newStatus }
  const [confirming,  setConfirming]  = useState(false);

  const fetchInsurances = async () => {
    setLoading(true);
    setError("");
    try {
      const res = await getAllInsurances();
      if (res.data) {
        // PENDING first
        const sorted = [...res.data].sort((a, b) => {
          if (a.status === "PENDING" && b.status !== "PENDING") return -1;
          if (a.status !== "PENDING" && b.status === "PENDING") return 1;
          return 0;
        });
        setInsurances(sorted);
      }
    } catch {
      setError("Failed to load insurance records.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchInsurances(); }, []);

  const openConfirm = (ins, newStatus) => {
    setPending({ ins, newStatus });
  };

  const handleConfirm = async () => {
    if (!pending) return;
    setConfirming(true);
    const { ins, newStatus } = pending;
    try {
      const payload = {
        patientId:    ins.patientId,
        policyNumber: ins.policyNumber,
        provider:     ins.provider,
        coverage:     ins.coverage,
        startDate:    ins.startDate,
        endDate:      ins.endDate,
        status:       newStatus,
      };
      await adminUpdateInsurance(ins.id, payload);
      toast.success(`Insurance ${newStatus === "ACTIVE" ? "approved" : newStatus === "REJECTED" ? "rejected" : "revoked"}.`);
      fetchInsurances();
    } catch {
      toast.error("Failed to update insurance status.");
    } finally {
      setConfirming(false);
      setPending(null);
    }
  };

  const columns = [
    {
      key: "patientName",
      header: "Patient",
      render: (val, row) => (
        <div>
          <p className="font-semibold text-slate-900 text-sm">{val || `ID ${row.patientId}`}</p>
          {row.patientEmail && <p className="text-xs text-slate-500 mt-0.5">{row.patientEmail}</p>}
        </div>
      ),
    },
    { key: "provider",     header: "Provider",   sortable: true },
    { key: "policyNumber", header: "Policy #",   render: (v) => <span className="font-mono text-sm">{v}</span> },
    { key: "coverage",     header: "Coverage",   sortable: true, render: (v) => `₹${v}` },
    {
      key: "status",
      header: "Status",
      sortable: true,
      render: (val) => <StatusBadge status={val} type="insurance" />,
    },
    {
      key: "id",
      header: "Actions",
      render: (_val, row) => (
        <div className="flex items-center gap-1.5">
          {row.status === "PENDING" && (
            <>
              <button
                onClick={() => openConfirm(row, "ACTIVE")}
                className="flex items-center gap-1 rounded-md bg-green-50 border border-green-200 px-2.5 py-1.5 text-xs font-medium text-green-700 hover:bg-green-100 transition-colors"
              >
                <CheckCircle className="h-3.5 w-3.5" />
                Approve
              </button>
              <button
                onClick={() => openConfirm(row, "REJECTED")}
                className="flex items-center gap-1 rounded-md bg-red-50 border border-red-200 px-2.5 py-1.5 text-xs font-medium text-red-600 hover:bg-red-100 transition-colors"
              >
                <XCircle className="h-3.5 w-3.5" />
                Reject
              </button>
            </>
          )}
          {row.status === "ACTIVE" && (
            <button
              onClick={() => openConfirm(row, "INACTIVE")}
              className="flex items-center gap-1 rounded-md bg-slate-50 border border-slate-200 px-2.5 py-1.5 text-xs font-medium text-slate-600 hover:bg-slate-100 transition-colors"
            >
              <Ban className="h-3.5 w-3.5" />
              Revoke
            </button>
          )}
          {row.status !== "PENDING" && row.status !== "ACTIVE" && (
            <span className="text-xs text-slate-400">—</span>
          )}
        </div>
      ),
    },
  ];

  const confirmLabel = pending?.newStatus === "ACTIVE"
    ? "Approve"
    : pending?.newStatus === "REJECTED"
    ? "Reject"
    : "Revoke";

  const confirmVariant = pending?.newStatus === "ACTIVE" ? "info" : "danger";

  return (
    <AppShell
      navItems={adminNavItems}
      brand="CareNexus"
      breadcrumb={[
        { label: "Admin",    path: "/home/admin" },
        { label: "Insurances" },
      ]}
    >
      <div className="space-y-5">
        <div>
          <h1 className="text-xl font-bold text-slate-900">Insurance Verification</h1>
          <p className="text-sm text-slate-500 mt-0.5">Review and verify patient insurance claims</p>
        </div>

        {loading && <TableSkeleton rows={5} cols={6} />}
        {!loading && error && <ErrorState message={error} onRetry={fetchInsurances} />}
        {!loading && !error && insurances.length === 0 && (
          <EmptyState type="insurance" title="No insurance records" message="No insurance claims have been submitted yet." />
        )}
        {!loading && !error && insurances.length > 0 && (
          <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.25 }}>
            <DataTable columns={columns} data={insurances} />
          </motion.div>
        )}
      </div>

      <ConfirmDialog
        open={!!pending}
        onOpenChange={(v) => { if (!v) setPending(null); }}
        title={`${confirmLabel} insurance claim?`}
        description={`This will set the insurance status to "${pending?.newStatus}".`}
        confirmText={confirmLabel}
        variant={confirmVariant}
        onConfirm={handleConfirm}
        loading={confirming}
      />
    </AppShell>
  );
};

export default AdminInsuranceList;
