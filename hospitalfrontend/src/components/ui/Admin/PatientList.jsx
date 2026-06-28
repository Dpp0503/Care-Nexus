import { useEffect, useState } from "react";
import { toast } from "sonner";
import { UserCheck, UserX } from "lucide-react";
import { motion } from "framer-motion";

import { getAllPatients } from "../../../axios/Admin/getAllPatients.js";
import toggleProfileActive from "../../../axios/Admin/toggleProfileActive.js";
import { AppShell } from "../../shared/AppShell.jsx";
import { adminNavItems } from "../../shared/navConfigs.js";
import { DataTable } from "../../shared/DataTable.jsx";
import { EmptyState, ErrorState } from "../../shared/EmptyState.jsx";
import { TableSkeleton } from "../../shared/Skeletons.jsx";

export const PatientList = () => {
  const [patients,  setPatients]  = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error,     setError]     = useState("");
  const [toggling,  setToggling]  = useState(null);

  const fetchPatients = async () => {
    setIsLoading(true);
    setError("");
    try {
      const res = await getAllPatients();
      setPatients(res.data || []);
    } catch (err) {
      setError(err.message || "Failed to fetch patients.");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => { fetchPatients(); }, []);

  const handleToggle = async (id, isActive) => {
    setToggling(id);
    try {
      const res = await toggleProfileActive({ id, isActive });
      if (res.status === 200) {
        toast.success(`Patient ${isActive ? "deactivated" : "activated"}.`);
        fetchPatients();
      } else {
        toast.error("Failed to toggle patient status.");
      }
    } catch {
      toast.error("Failed to toggle patient status.");
    } finally {
      setToggling(null);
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
      key: "firstName",
      header: "Name",
      sortable: true,
      render: (val, row) => (
        <span className="font-medium text-slate-800">
          {val} {row.lastName}
        </span>
      ),
    },
    { key: "phoneNumber", header: "Phone" },
    {
      key: "gender",
      header: "Gender",
      render: (val) => val
        ? val.charAt(0).toUpperCase() + val.slice(1).toLowerCase()
        : "—",
    },
    { key: "dateOfBirth",  header: "Date of Birth" },
    {
      key: "bloodGroup",
      header: "Blood Group",
      render: (val) => val ? val.replace("_", " ") : "—",
    },
    {
      key: "isActive",
      header: "Status",
      render: (val) => (
        <span className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-medium ${
          val
            ? "bg-green-50 text-green-700"
            : "bg-slate-100 text-slate-500"
        }`}>
          <span className={`h-1.5 w-1.5 rounded-full ${val ? "bg-green-500" : "bg-slate-400"}`} />
          {val ? "Active" : "Inactive"}
        </span>
      ),
    },
    {
      key: "id",
      header: "Action",
      render: (_val, row) => (
        <button
          onClick={() => handleToggle(row.id, row.isActive)}
          disabled={toggling === row.id}
          className={`flex items-center gap-1 rounded-md px-3 py-1.5 text-xs font-medium transition-colors disabled:opacity-50 ${
            row.isActive
              ? "bg-red-50 border border-red-200 text-red-600 hover:bg-red-100"
              : "bg-green-50 border border-green-200 text-green-700 hover:bg-green-100"
          }`}
        >
          {row.isActive ? <UserX className="h-3.5 w-3.5" /> : <UserCheck className="h-3.5 w-3.5" />}
          {toggling === row.id ? "…" : row.isActive ? "Deactivate" : "Activate"}
        </button>
      ),
    },
  ];

  return (
    <AppShell
      navItems={adminNavItems}
      brand="CareNexus"
      breadcrumb={[
        { label: "Admin",    path: "/home/admin" },
        { label: "Patients"                      },
      ]}
    >
      <div className="space-y-5">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-xl font-bold text-slate-900">Patients</h1>
            <p className="text-sm text-slate-500 mt-0.5">{patients.length} registered patients</p>
          </div>
        </div>

        {isLoading && <TableSkeleton rows={7} cols={8} />}
        {!isLoading && error && <ErrorState message={error} onRetry={fetchPatients} />}
        {!isLoading && !error && patients.length === 0 && (
          <EmptyState type="generic" title="No patients" message="No patients registered yet." />
        )}
        {!isLoading && !error && patients.length > 0 && (
          <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.25 }}>
            <DataTable columns={columns} data={patients} />
          </motion.div>
        )}
      </div>
    </AppShell>
  );
};

export default PatientList;