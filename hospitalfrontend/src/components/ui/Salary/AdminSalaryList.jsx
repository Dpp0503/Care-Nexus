import { useState, useEffect } from "react";
import { toast } from "sonner";
import { IndianRupee, CheckCircle } from "lucide-react";
import { motion } from "framer-motion";

import getAllDoctors from "../../../axios/Admin/getAllDoctors";
import getAllSalaries from "../../../axios/Salary/getAllSalaries";
import paySalary from "../../../axios/Salary/paySalary";

import SetSalaryModal from "./SetSalaryModal";
import { AppShell } from "../../shared/AppShell.jsx";
import { adminNavItems } from "../../shared/navConfigs.js";
import { DataTable } from "../../shared/DataTable.jsx";
import { StatusBadge } from "../../shared/StatusBadge.jsx";
import { ConfirmDialog } from "../../shared/ConfirmDialog.jsx";

const AdminSalaryList = () => {
  const [doctors, setDoctors] = useState([]);
  const [salaries, setSalaries] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [modalOpen, setModalOpen] = useState(false);
  const [selectedDoctor, setSelectedDoctor] = useState(null);
  const [selectedSalary, setSelectedSalary] = useState(null);

  const [payPendingId, setPayPendingId] = useState(null);
  const [paying, setPaying] = useState(false);

  const fetchData = async () => {
    setLoading(true);
    setError("");
    try {
      const [docsRes, salsRes] = await Promise.all([
        getAllDoctors().catch(() => ({ data: [] })),
        getAllSalaries().catch(() => []),
      ]);
      setDoctors(docsRes.data || []);
      setSalaries(salsRes || []);
    } catch (err) {
      setError(err.message || "Failed to load salary data.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { 
    // eslint-disable-next-line react-hooks/set-state-in-effect
    fetchData(); 
  }, []);

  const getSalary = (docId) => salaries.find((s) => s.doctorId === docId);

  const handleSetSalary = (doctor, salary) => {
    setSelectedDoctor(doctor);
    setSelectedSalary(salary);
    setModalOpen(true);
  };

  const handlePay = async () => {
    if (!payPendingId) return;
    setPaying(true);
    try {
      await paySalary(payPendingId);
      toast.success("Salary marked as PAID.");
      fetchData();
    } catch (err) {
      toast.error(err.response?.data?.message || err.message || "Error paying salary.");
    } finally {
      setPaying(false);
      setPayPendingId(null);
    }
  };

  const columns = [
    {
      key: "name",
      header: "Doctor",
      sortable: true,
      render: (val, row) => (
        <div>
          <p className="font-semibold text-slate-900">Dr. {val}</p>
          <p className="text-xs text-slate-500">{row.specialization}</p>
        </div>
      ),
    },
    {
      key: "amount",
      header: "Amount",
      render: (_val, row) => {
        const sal = getSalary(row.id);
        return sal ? (
          <span className="font-bold text-slate-900">₹{sal.salary}</span>
        ) : (
          <span className="text-slate-400 italic text-sm">Not Set</span>
        );
      },
    },
    {
      key: "status",
      header: "Status",
      render: (_val, row) => {
        const sal = getSalary(row.id);
        if (!sal) return <span className="text-slate-400 text-sm">—</span>;
        return <StatusBadge status={sal.status} />;
      },
    },
    {
      key: "cycle",
      header: "Billing Cycle",
      render: (_val, row) => {
        const sal = getSalary(row.id);
        if (!sal) return <span className="text-slate-400 text-sm">—</span>;
        return (
          <div className="text-xs text-slate-600">
            <p>{sal.startDate}</p>
            <p className="text-slate-400">to {sal.endDate}</p>
          </div>
        );
      },
    },
    {
      key: "id",
      header: "Actions",
      render: (_val, row) => {
        const sal = getSalary(row.id);
        return (
          <div className="flex items-center gap-2">
            <button
              onClick={() => handleSetSalary(row, sal)}
              disabled={sal && sal.status !== "PAID"}
              title={sal && sal.status !== "PAID" ? "Please pay pending salary before updating base salary" : ""}
              className="flex items-center gap-1.5 rounded-md border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <IndianRupee className="h-3.5 w-3.5" /> {sal ? "Update" : "Set Salary"}
            </button>
            {sal && (sal.status === "PENDING" || sal.status === "UNPAID") && (
              <button
                onClick={() => setPayPendingId(row.id)}
                className="flex items-center gap-1.5 rounded-md bg-teal-50 border border-teal-200 px-3 py-1.5 text-xs font-medium text-teal-700 hover:bg-teal-100 transition-colors"
              >
                <CheckCircle className="h-3.5 w-3.5" /> Pay Now
              </button>
            )}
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
        { label: "Admin",    path: "/home/admin" },
        { label: "Salaries" },
      ]}
    >
      <div className="space-y-5">
        <div>
          <h1 className="text-xl font-bold text-slate-900">Doctor Salaries</h1>
          <p className="text-sm text-slate-500 mt-0.5">Manage physician compensation and billing cycles.</p>
        </div>

        {loading && <p className="text-sm text-slate-500">Loading...</p>}
        {error && <p className="text-sm text-red-500">{error}</p>}
        <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.25 }}>
          <DataTable columns={columns} data={doctors} />
        </motion.div>

        {modalOpen && (
          <SetSalaryModal
            doctor={selectedDoctor}
            currentSalary={selectedSalary}
            onClose={() => setModalOpen(false)}
            onSuccess={() => {
              setModalOpen(false);
              fetchData();
              toast.success("Salary configuration updated.");
            }}
          />
        )}
      </div>

      <ConfirmDialog
        open={!!payPendingId}
        onOpenChange={(v) => { if (!v) setPayPendingId(null); }}
        title="Process Salary Payment"
        description="Are you sure you want to mark this salary as PAID? This action cannot be undone."
        confirmText="Confirm Payment"
        onConfirm={handlePay}
        loading={paying}
      />
    </AppShell>
  );
};

export default AdminSalaryList;
