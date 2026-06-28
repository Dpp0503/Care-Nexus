import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "sonner";
import { motion } from "framer-motion";

import patientGetMyBills from "../../../axios/Bills/patientGetMyBills";
import patientGetBillByStatus from "../../../axios/Bills/patientGetBillByStatus";
import patientPayBillInsurance from "../../../axios/Bills/patientPayBillInsurance";

import { AppShell } from "../../shared/AppShell.jsx";
import { patientNavItems } from "../../shared/navConfigs.js";
import { StatusBadge } from "../../shared/StatusBadge.jsx";
import { DataTable } from "../../shared/DataTable.jsx";
import { EmptyState, ErrorState } from "../../shared/EmptyState.jsx";
import { TableSkeleton } from "../../shared/Skeletons.jsx";
import { ConfirmDialog } from "../../shared/ConfirmDialog.jsx";

const FILTER_OPTIONS = [
  { value: "ALL",               label: "All Bills"           },
  { value: "PENDING",           label: "Pending"             },
  { value: "OVERDUE",           label: "Overdue"             },
  { value: "PAID",              label: "Paid (Online)"       },
  { value: "PAID_BY_CASH",      label: "Paid (Cash)"         },
  { value: "PAYMENT_INSURANCE", label: "Paid (Insurance)"    },
];

export const PatientBills = () => {
  const navigate = useNavigate();
  const [bills,       setBills]       = useState([]);
  const [loading,     setLoading]     = useState(true);
  const [error,       setError]       = useState("");
  const [filter,      setFilter]      = useState("ALL");
  const [payingId,    setPayingId]    = useState(null);   // bill being paid via insurance
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [pendingBill, setPendingBill] = useState(null);

  const fetchBills = async () => {
    setLoading(true);
    setError("");
    try {
      const res = filter === "ALL"
        ? await patientGetMyBills()
        : await patientGetBillByStatus(filter);
      setBills(res.data || []);
    } catch (err) {
      setError(err.response?.data?.message || err.message || "Failed to load bills.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchBills(); }, [filter]);

  const openInsurancePay = (bill) => {
    setPendingBill(bill);
    setConfirmOpen(true);
  };

  const handleInsurancePay = async () => {
    if (!pendingBill) return;
    setPayingId(pendingBill.id);
    try {
      const res = await patientPayBillInsurance(pendingBill.id);
      if (res.status === 200) {
        toast.success("Bill paid via insurance.");
        fetchBills();
      }
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to pay with insurance.");
    } finally {
      setPayingId(null);
      setConfirmOpen(false);
      setPendingBill(null);
    }
  };

  const columns = [
    {
      key: "id",
      header: "Bill #",
      sortable: true,
      render: (val) => <span className="font-semibold text-slate-900">#{val}</span>,
    },
    {
      key: "appointment",
      header: "Appointment",
      render: (val) => <span className="text-slate-600">Appt #{val}</span>,
    },
    {
      key: "amount",
      header: "Amount",
      sortable: true,
      render: (val) => <span className="font-semibold text-slate-900">₹{val}</span>,
    },
    {
      key: "status",
      header: "Status",
      sortable: true,
      render: (val) => <StatusBadge status={val} type="bill" />,
    },
    {
      key: "actions",
      header: "Actions",
      render: (_val, row) => {
        const isPending = row.status === "PENDING" || row.status === "OVERDUE";
        if (!isPending) {
          return <span className="text-xs text-slate-400 font-medium">Settled</span>;
        }
        return (
          <div className="flex items-center gap-2">
            <button
              onClick={() => navigate(`/patient/pay-bill/${row.id}`)}
              className="rounded-md bg-primary px-3 py-1.5 text-xs font-semibold text-white hover:bg-primary/90 transition-colors"
            >
              Pay Online
            </button>
            <button
              onClick={() => openInsurancePay(row)}
              disabled={payingId === row.id}
              className="rounded-md border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-50 transition-colors"
            >
              Use Insurance
            </button>
          </div>
        );
      },
    },
  ];

  return (
    <AppShell
      navItems={patientNavItems}
      brand="CareNexus"
      breadcrumb={[
        { label: "Patient Portal", path: "/home/patient" },
        { label: "Bills & Payments" },
      ]}
    >
      <div className="space-y-5">
        {/* Title + filter */}
        <div className="flex items-center justify-between flex-wrap gap-3">
          <div>
            <h1 className="text-xl font-bold text-slate-900">Bills & Payments</h1>
            <p className="text-sm text-slate-500 mt-0.5">Your complete billing history</p>
          </div>
          <div className="flex items-center gap-2">
            <label htmlFor="bill-filter" className="text-sm font-medium text-slate-600">Filter:</label>
            <select
              id="bill-filter"
              value={filter}
              onChange={(e) => setFilter(e.target.value)}
              className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-sm text-slate-700 focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20 transition-all"
            >
              {FILTER_OPTIONS.map((o) => (
                <option key={o.value} value={o.value}>{o.label}</option>
              ))}
            </select>
          </div>
        </div>

        {loading && <TableSkeleton rows={5} cols={5} />}

        {!loading && error && <ErrorState message={error} onRetry={fetchBills} />}

        {!loading && !error && bills.length === 0 && (
          <EmptyState
            type="bills"
            title="No bills found"
            message={filter === "ALL"
              ? "You don't have any bills yet."
              : `No bills with status "${filter.replace(/_/g, " ")}".`}
          />
        )}

        {!loading && !error && bills.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.25 }}
          >
            <DataTable columns={columns} data={bills} />
          </motion.div>
        )}
      </div>

      {/* Insurance payment confirmation */}
      <ConfirmDialog
        open={confirmOpen}
        onOpenChange={setConfirmOpen}
        title="Pay with Insurance?"
        description={`This will attempt to pay Bill #${pendingBill?.id} (₹${pendingBill?.amount}) using your active insurance coverage.`}
        confirmText="Pay with Insurance"
        variant="warning"
        cancelText="Cancel"
        onConfirm={handleInsurancePay}
        loading={!!payingId}
      />
    </AppShell>
  );
};

export default PatientBills;
