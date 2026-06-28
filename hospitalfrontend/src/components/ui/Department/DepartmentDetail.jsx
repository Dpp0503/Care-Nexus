import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { useSelector } from "react-redux";
import { toast } from "sonner";
import { ArrowLeft, Stethoscope, UserCircle, CalendarPlus } from "lucide-react";
import { motion } from "framer-motion";

import getDoctorByDepartment from "../../../axios/Department/getDoctorByDepartment";
import getDepartmentById from "../../../axios/Department/getDepartment";
import { AppShell } from "../../shared/AppShell.jsx";
import { adminNavItems, patientNavItems, doctorNavItems } from "../../shared/navConfigs.js";
import { DataTable } from "../../shared/DataTable.jsx";
import { EmptyState, ErrorState } from "../../shared/EmptyState.jsx";
import { TableSkeleton } from "../../shared/Skeletons.jsx";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "../dialog.tsx";

export const DepartmentDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();

  const auth = useSelector((s) => s.auth);
  const roleString = auth?.roles?.join(",") || "";
  const isAdmin = roleString.includes("ADMIN");
  const isDoctor = roleString.includes("DOCTOR");
  const isPatient = roleString.includes("PATIENT");

  let currentNavItems = patientNavItems;
  let homePath = "/home/patient";
  let homeLabel = "Patient Portal";

  let prefix = "patient";
  if (isAdmin) {
    currentNavItems = adminNavItems;
    homePath = "/home/admin";
    homeLabel = "Admin Portal";
    prefix = "admin";
  } else if (isDoctor) {
    currentNavItems = doctorNavItems;
    homePath = "/home/doctor";
    homeLabel = "Doctor Portal";
    prefix = "doctor";
  }

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [department, setDepartment] = useState({
    name: "",
    description: "",
    headDoctorId: "",
  });
  const [doctors, setDoctors] = useState([]);
  const [selectedBio, setSelectedBio] = useState(null);

  const loadData = async () => {
    setLoading(true);
    setError("");
    try {
      const [deptRes, docRes] = await Promise.all([
        getDepartmentById(id, prefix),
        getDoctorByDepartment(id, prefix).catch(() => ({ data: [] }))
      ]);

      if (deptRes.status === 200) {
        setDepartment({
          name: deptRes.data.name || "",
          description: deptRes.data.description || "",
          headDoctorId: deptRes.data.headDoctorId || "",
        });
        setDoctors(docRes.data || []);
      } else {
        setError("Failed to load department details.");
      }
    } catch (err) {
      setError(err.response?.data || "Error fetching department data.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { loadData(); }, [id]);

  const headDoctor = doctors.find((d) => d.id === department.headDoctorId);

  const columns = [
    {
      key: "name",
      header: "Doctor Name",
      sortable: true,
      render: (val, row) => (
        <div className="flex items-center gap-2">
          <UserCircle className="h-4 w-4 text-slate-400" strokeWidth={1.75} />
          <span className="font-semibold text-slate-900">Dr. {val}</span>
          {row.id === department.headDoctorId && (
            <span className="ml-1 rounded bg-teal-50 px-1.5 py-0.5 text-[10px] font-bold text-teal-700 uppercase tracking-wide">
              Head
            </span>
          )}
        </div>
      ),
    },
    { key: "specialization", header: "Specialization", sortable: true, render: (v) => v || "—" },
    { key: "qualification",  header: "Qualification", render: (v) => v || "—" },
    {
      key: "bio",
      header: "Bio",
      render: (val, row) => val ? (
        <div className="flex items-start gap-2">
          <span className="text-xs text-slate-600 line-clamp-2 max-w-[200px]" title={val}>{val}</span>
          {val.length > 60 && (
            <button
              onClick={() => setSelectedBio(row)}
              className="text-[10px] font-bold text-primary hover:text-primary/80 transition-colors shrink-0 mt-0.5 whitespace-nowrap bg-primary/5 px-2 py-0.5 rounded"
            >
              View
            </button>
          )}
        </div>
      ) : (
        <span className="text-xs text-slate-400 italic">No Bio Yet</span>
      ),
    },
    {
      key: "consultationFee",
      header: "Fee",
      sortable: true,
      render: (val) => <span className="font-medium text-slate-800">₹{val || 0}</span>,
    },
  ];

  if (isPatient) {
    columns.push({
      key: "id",
      header: "Action",
      render: (_val, row) => (
        <button
          onClick={() => navigate(`/book-appointment/${row.id}`)}
          className="flex items-center gap-1.5 rounded-md bg-primary/10 px-3 py-1.5 text-xs font-semibold text-primary hover:bg-primary hover:text-white transition-colors"
        >
          <CalendarPlus className="h-3.5 w-3.5" /> Book
        </button>
      ),
    });
  }

  return (
    <AppShell
      navItems={currentNavItems}
      brand="CareNexus"
      breadcrumb={[
        { label: homeLabel, path: homePath },
        { label: "Departments", path: "/departments" },
        { label: department.name || "Details" },
      ]}
    >
      <div className="space-y-6">
        <button
          onClick={() => navigate("/departments")}
          className="inline-flex items-center gap-1.5 text-sm text-slate-500 hover:text-slate-800 transition-colors"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to departments
        </button>

        {loading ? (
          <TableSkeleton rows={4} cols={5} />
        ) : error ? (
          <ErrorState message={error} onRetry={loadData} />
        ) : (
          <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.25 }}>
            {/* Overview Card */}
            <div className="rounded-2xl border border-slate-100 bg-white shadow-sm overflow-hidden mb-6">
              <div className="p-6 border-b border-slate-100 bg-slate-50/50 flex flex-col md:flex-row md:items-start justify-between gap-6">
                <div className="flex-1">
                  <p className="text-[10px] font-bold text-primary uppercase tracking-wider mb-1.5">Department Overview</p>
                  <h1 className="text-2xl font-bold text-slate-900">{department.name}</h1>
                  <p className="text-sm text-slate-600 mt-2 max-w-2xl leading-relaxed">{department.description}</p>
                </div>
                
                <div className="rounded-xl bg-white border border-slate-200 p-4 shrink-0 min-w-[220px]">
                  <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">Head of Department</p>
                  <div className="flex items-center gap-3">
                    <div className="flex h-10 w-10 items-center justify-center rounded-full bg-teal-50">
                      <Stethoscope className="h-5 w-5 text-teal-600" />
                    </div>
                    <div>
                      <p className="font-bold text-slate-900">
                        {headDoctor ? `Dr. ${headDoctor.name}` : "None Assigned"}
                      </p>
                      {headDoctor && (
                        <p className="text-xs text-slate-500">{headDoctor.specialization}</p>
                      )}
                    </div>
                  </div>
                </div>
              </div>

              {/* Staff Table */}
              <div className="p-6">
                <h2 className="text-base font-semibold text-slate-800 mb-4">Medical Staff ({doctors.length})</h2>
                {doctors.length === 0 ? (
                  <EmptyState type="generic" title="No staff" message="This department currently has no assigned medical staff." />
                ) : (
                  <DataTable columns={columns} data={doctors} />
                )}
              </div>
            </div>
          </motion.div>
        )}
      </div>

      {/* Doctor Bio Modal */}
      <Dialog open={!!selectedBio} onOpenChange={(open) => !open && setSelectedBio(null)}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 text-slate-900">
              <Stethoscope className="h-5 w-5 text-primary" strokeWidth={2} />
              Dr. {selectedBio?.name}'s Bio
            </DialogTitle>
          </DialogHeader>
          <div className="mt-2 text-sm text-slate-700 leading-relaxed whitespace-pre-wrap max-h-[60vh] overflow-y-auto pr-2">
            {selectedBio?.bio}
          </div>
        </DialogContent>
      </Dialog>
    </AppShell>
  );
};

export default DepartmentDetails;