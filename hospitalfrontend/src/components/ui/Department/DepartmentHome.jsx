import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useSelector } from "react-redux";
import { toast } from "sonner";
import { Building2, Trash2, Edit, Eye, Plus } from "lucide-react";
import { motion } from "framer-motion";

import getAllDepartment from "../../../axios/Department/getAllDepartment";
import getAllDoctors from "../../../axios/Admin/getAllDoctors";
import deleteDepartment from "../../../axios/Department/deleteDepartment";

import { AppShell } from "../../shared/AppShell.jsx";
import { adminNavItems, patientNavItems } from "../../shared/navConfigs.js";
import { DataTable } from "../../shared/DataTable.jsx";
import { EmptyState, ErrorState } from "../../shared/EmptyState.jsx";
import { TableSkeleton } from "../../shared/Skeletons.jsx";
import { ConfirmDialog } from "../../shared/ConfirmDialog.jsx";

export const DepartmentHome = () => {
  const navigate = useNavigate();
  const auth = useSelector((s) => s.auth);
  const isAdmin = auth?.roles?.includes("ADMIN");

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [departments, setDepartments] = useState([]);
  const [doctors, setDoctors] = useState([]);
  const [deletePending, setDeletePending] = useState(null); // id to delete
  const [deleting, setDeleting] = useState(false);

  const fetchData = async () => {
    setLoading(true);
    setError("");
    try {
      const [deptRes, docRes] = await Promise.all([
        getAllDepartment(),
        getAllDoctors().catch(() => ({ data: [] }))
      ]);
      setDepartments(deptRes.status === 200 ? deptRes.data : []);
      setDoctors(docRes.data || []);
    } catch (err) {
      setError(err.response?.data || err.message || "Failed to load departments.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { 
    // eslint-disable-next-line react-hooks/set-state-in-effect
    fetchData(); 
  }, []);

  const handleDelete = async () => {
    if (!deletePending) return;
    setDeleting(true);
    try {
      const res = await deleteDepartment(deletePending);
      if (res.status === 200) {
        toast.success("Department deleted successfully.");
        fetchData();
      } else {
        toast.error("Failed to delete department.");
      }
    } catch (err) {
      toast.error(err.response?.data || err.message || "Failed to delete department.");
    } finally {
      setDeleting(false);
      setDeletePending(null);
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
      key: "name",
      header: "Department",
      sortable: true,
      render: (val) => (
        <span className="inline-flex items-center gap-1.5 font-medium text-slate-800">
          <Building2 className="h-4 w-4 text-slate-400" strokeWidth={1.75} />
          {val}
        </span>
      ),
    },
    {
      key: "description",
      header: "Description",
      render: (val) => (
        <div className="max-w-[200px] truncate text-slate-600 text-sm" title={val}>
          {val}
        </div>
      ),
    },
    {
      key: "headDoctorId",
      header: "Head Doctor",
      render: (val) => {
        const doc = doctors.find((d) => d.id === val);
        return doc ? (
          <span className="font-medium text-slate-800">Dr. {doc.name}</span>
        ) : (
          <span className="text-slate-400 text-sm italic">Not Assigned</span>
        );
      },
    },
    {
      key: "doctorIds",
      header: "Staff",
      render: (val) => {
        if (!val || val.length === 0) return <span className="text-slate-400 text-sm italic">None</span>;
        const count = val.length;
        return (
          <span className="text-sm text-slate-700">
            {count} {count === 1 ? "Doctor" : "Doctors"}
          </span>
        );
      },
    },
    {
      key: "id",
      header: "Actions",
      render: (_val, row) => (
        <div className="flex items-center gap-1.5">
          <button
            onClick={() => navigate(`/department/details/${row.id}`)}
            className="flex items-center gap-1 rounded-md bg-slate-50 border border-slate-200 px-2.5 py-1.5 text-xs font-medium text-slate-600 hover:bg-slate-100 transition-colors"
          >
            <Eye className="h-3.5 w-3.5" /> View
          </button>
          {isAdmin && (
            <>
              <button
                onClick={() => navigate(`/admin/update-department/${row.id}`)}
                className="flex items-center gap-1 rounded-md bg-blue-50 border border-blue-200 px-2.5 py-1.5 text-xs font-medium text-blue-600 hover:bg-blue-100 transition-colors"
              >
                <Edit className="h-3.5 w-3.5" /> Edit
              </button>
              <button
                onClick={() => setDeletePending(row.id)}
                className="flex items-center gap-1 rounded-md bg-red-50 border border-red-200 px-2.5 py-1.5 text-xs font-medium text-red-600 hover:bg-red-100 transition-colors"
              >
                <Trash2 className="h-3.5 w-3.5" /> Delete
              </button>
            </>
          )}
        </div>
      ),
    },
  ];

  return (
    <AppShell
      navItems={isAdmin ? adminNavItems : patientNavItems}
      brand="CareNexus"
      breadcrumb={[
        { label: isAdmin ? "Admin Portal" : "Patient Portal", path: isAdmin ? "/home/admin" : "/home/patient" },
        { label: "Departments" },
      ]}
    >
      <div className="space-y-5">
        <div className="flex items-center justify-between flex-wrap gap-4">
          <div>
            <h1 className="text-xl font-bold text-slate-900">Hospital Departments</h1>
            <p className="text-sm text-slate-500 mt-0.5">View clinical departments, heads, and assigned medical staff</p>
          </div>
          {isAdmin && (
            <button
              onClick={() => navigate("/admin/add-department")}
              className="flex items-center gap-2 rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-white hover:bg-primary/90 transition-colors"
            >
              <Plus className="h-4 w-4" /> Add Department
            </button>
          )}
        </div>

        {loading && <TableSkeleton rows={5} cols={6} />}
        {!loading && error && <ErrorState message={error} onRetry={fetchData} />}
        {!loading && !error && departments.length === 0 && (
          <EmptyState type="generic" title="No departments" message="There are currently no departments configured." />
        )}
        {!loading && !error && departments.length > 0 && (
          <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.25 }}>
            <DataTable columns={columns} data={departments} />
          </motion.div>
        )}
      </div>

      <ConfirmDialog
        open={!!deletePending}
        onOpenChange={(v) => { if (!v) setDeletePending(null); }}
        title="Delete department?"
        description="This will remove the department from the system. This cannot be undone."
        confirmText="Delete"
        variant="danger"
        onConfirm={handleDelete}
        loading={deleting}
      />
    </AppShell>
  );
};

export default DepartmentHome;