import { useEffect, useState } from "react";
import { Stethoscope } from "lucide-react";
import { motion } from "framer-motion";

import { getAllDoctors } from "../../../axios/Admin/getAllDoctors.js";
import { AppShell } from "../../shared/AppShell.jsx";
import { adminNavItems } from "../../shared/navConfigs.js";
import { DataTable } from "../../shared/DataTable.jsx";
import { EmptyState, ErrorState } from "../../shared/EmptyState.jsx";
import { TableSkeleton } from "../../shared/Skeletons.jsx";

export const DoctorList = () => {
  const [doctors,   setDoctors]   = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error,     setError]     = useState("");

  const fetchDoctors = async () => {
    setIsLoading(true);
    setError("");
    try {
      const res = await getAllDoctors();
      setDoctors(res.data || []);
    } catch (err) {
      setError(err.message || "Failed to fetch doctors.");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => { fetchDoctors(); }, []);

  const columns = [
    {
      key: "id",
      header: "ID",
      sortable: true,
      render: (val) => <span className="font-semibold text-slate-900">#{val}</span>,
    },
    {
      key: "name",
      header: "Doctor Name",
      sortable: true,
      render: (val) => (
        <div className="flex items-center gap-2">
          <Stethoscope className="h-4 w-4 text-slate-400" strokeWidth={1.75} />
          <span className="font-medium text-slate-800">Dr. {val}</span>
        </div>
      ),
    },
    { key: "specialization", header: "Specialization", sortable: true },
    { key: "qualification",  header: "Qualification" },
    {
      key: "consultationFee",
      header: "Consultation Fee",
      sortable: true,
      render: (val) => <span className="font-medium text-slate-800">₹{val}</span>,
    },
  ];

  return (
    <AppShell
      navItems={adminNavItems}
      brand="CareNexus"
      breadcrumb={[
        { label: "Admin",   path: "/home/admin" },
        { label: "Doctors"                      },
      ]}
    >
      <div className="space-y-5">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-xl font-bold text-slate-900">Registered Doctors</h1>
            <p className="text-sm text-slate-500 mt-0.5">{doctors.length} active physicians</p>
          </div>
        </div>

        {isLoading && <TableSkeleton rows={7} cols={5} />}
        {!isLoading && error && <ErrorState message={error} onRetry={fetchDoctors} />}
        {!isLoading && !error && doctors.length === 0 && (
          <EmptyState type="generic" title="No doctors" message="No doctors registered yet." />
        )}
        {!isLoading && !error && doctors.length > 0 && (
          <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.25 }}>
            <DataTable columns={columns} data={doctors} />
          </motion.div>
        )}
      </div>
    </AppShell>
  );
};

export default DoctorList;