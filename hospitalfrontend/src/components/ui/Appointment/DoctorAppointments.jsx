import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "sonner";
import { FileText, FilePlus, UserCircle, ClipboardList, Loader2 } from "lucide-react";
import { motion } from "framer-motion";

import getDoctorAppointments from "../../../axios/Appointment/getDoctorAppointments";
import getPatientDetails from "../../../axios/Doctor/getPatientDetails";

import { AppShell } from "../../shared/AppShell.jsx";
import { doctorNavItems } from "../../shared/navConfigs.js";
import { StatusBadge } from "../../shared/StatusBadge.jsx";
import { DataTable } from "../../shared/DataTable.jsx";
import { EmptyState, ErrorState } from "../../shared/EmptyState.jsx";
import { TableSkeleton } from "../../shared/Skeletons.jsx";
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription
} from "../dialog.tsx";

function formatTime(slot) {
  if (slot == null) return "N/A";
  const a  = slot >= 12 ? "PM" : "AM";
  const h  = slot % 12 || 12;
  const nh = (slot + 1) % 24;
  const na = nh >= 12 ? "PM" : "AM";
  const nh12 = nh % 12 || 12;
  return `${h}:00 ${a} – ${nh12}:00 ${na}`;
}

function PatientInfoModal({ patient, open, onClose }) {
  if (!patient) return null;

  const fields = [
    { label: "Name",           value: `${patient.firstName} ${patient.lastName}` },
    { label: "Phone",          value: patient.phoneNumber },
    { label: "Date of Birth",  value: patient.dateOfBirth },
    { label: "Gender",         value: patient.gender },
    { label: "Blood Group",    value: patient.bloodGroup?.replace("_", " ") },
    { label: "Allergies",      value: patient.allergies      || "None reported"  },
    { label: "Medical History",value: patient.medicalHistory || "None reported"  },
    { label: "Medications",    value: patient.medications    || "None reported"  },
  ];

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-lg">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <UserCircle className="h-5 w-5 text-primary" strokeWidth={1.75} />
            Patient Details
          </DialogTitle>
          <DialogDescription>
            Medical history and contact information
          </DialogDescription>
        </DialogHeader>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mt-1">
          {fields.map(({ label, value }) => (
            <div key={label} className={label === "Medical History" || label === "Allergies" || label === "Medications" ? "col-span-2" : ""}>
              <p className="text-xs font-semibold uppercase tracking-wider text-slate-400 mb-0.5">{label}</p>
              <p className="text-sm text-slate-800">{value || "—"}</p>
            </div>
          ))}
        </div>
      </DialogContent>
    </Dialog>
  );
}

export const DoctorAppointments = () => {
  const navigate = useNavigate();
  const [loading,      setLoading]      = useState(true);
  const [error,        setError]        = useState("");
  const [appointments, setAppointments] = useState([]);
  const [patient,      setPatient]      = useState(null);
  const [modalOpen,    setModalOpen]    = useState(false);
  const [loadingPt,    setLoadingPt]    = useState(false);

  const fetchAppointments = async () => {
    setLoading(true);
    setError("");
    try {
      const res = await getDoctorAppointments();
      if (res.status === 200) setAppointments(res.data);
      else setError(res.message || "Failed to fetch appointments.");
    } catch (e) {
      setError(e.message || "Failed to fetch appointments.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchAppointments(); }, []);

  const openPatient = async (patientId) => {
    setLoadingPt(true);
    setPatient(null);
    setModalOpen(true);
    try {
      const res = await getPatientDetails(patientId);
      if (res.status === 200) setPatient(res.data);
      else toast.error("Failed to load patient details.");
    } catch {
      toast.error("Failed to load patient details.");
      setModalOpen(false);
    } finally {
      setLoadingPt(false);
    }
  };

  const columns = [
    {
      key: "id",
      header: "Appt #",
      sortable: true,
      render: (val) => <span className="font-semibold text-slate-900">#{val}</span>,
    },
    {
      key: "appointmentDate",
      header: "Date & Time",
      sortable: true,
      render: (val, row) => (
        <div>
          <p className="font-medium text-slate-800">{val}</p>
          <p className="text-xs text-slate-500 mt-0.5">{formatTime(row.hourSlot)}</p>
        </div>
      ),
    },
    {
      key: "reason",
      header: "Reason",
      render: (val) => (
        <span className="max-w-[180px] block truncate text-slate-600" title={val}>{val || "—"}</span>
      ),
    },
    {
      key: "status",
      header: "Status",
      sortable: true,
      render: (val) => <StatusBadge status={val} type="appointment" />,
    },
    {
      key: "actions",
      header: "Actions",
      render: (_val, row) => (
        <div className="flex items-center gap-1.5 flex-wrap">
          <button
            onClick={() => openPatient(row.patientId)}
            className="flex items-center gap-1 rounded-md border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-600 hover:bg-slate-50 transition-colors"
          >
            <UserCircle className="h-3.5 w-3.5" />
            Patient
          </button>
          <button
            onClick={() => navigate(`/doctor/update-appointment/${row.id}`, { state: { appointment: row } })}
            className="flex items-center gap-1 rounded-md border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-600 hover:bg-slate-50 transition-colors"
          >
            <ClipboardList className="h-3.5 w-3.5" />
            Update
          </button>
          {row.prescriptionId ? (
            <button
              onClick={() => navigate(`/doctor/view-prescription/${row.prescriptionId}`)}
              className="flex items-center gap-1 rounded-md bg-blue-50 border border-blue-200 px-2.5 py-1.5 text-xs font-medium text-blue-700 hover:bg-blue-100 transition-colors"
            >
              <FileText className="h-3.5 w-3.5" />
              Prescription
            </button>
          ) : (row.status === "Completed" || row.status === "Pending_Payment") ? (
            <button
              onClick={() => navigate(`/doctor/create-prescription/${row.id}`)}
              className="flex items-center gap-1 rounded-md bg-primary/5 border border-primary/20 px-2.5 py-1.5 text-xs font-medium text-primary hover:bg-primary/10 transition-colors"
            >
              <FilePlus className="h-3.5 w-3.5" />
              Add Prescription
            </button>
          ) : null}
        </div>
      ),
    },
  ];

  return (
    <AppShell
      navItems={doctorNavItems}
      brand="CareNexus"
      breadcrumb={[
        { label: "Doctor Portal", path: "/home/doctor" },
        { label: "Appointments" },
      ]}
    >
      <div className="space-y-5">
        <div>
          <h1 className="text-xl font-bold text-slate-900">My Appointments</h1>
          <p className="text-sm text-slate-500 mt-0.5">Patient schedule and clinical actions</p>
        </div>

        {loading && <TableSkeleton rows={6} cols={5} />}
        {!loading && error && <ErrorState message={error} onRetry={fetchAppointments} />}
        {!loading && !error && appointments.length === 0 && (
          <EmptyState type="appointments" title="No appointments" message="You have no appointments scheduled." />
        )}
        {!loading && !error && appointments.length > 0 && (
          <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.25 }}>
            <DataTable columns={columns} data={appointments} />
          </motion.div>
        )}
      </div>

      {/* Patient Details Modal */}
      <Dialog open={modalOpen} onOpenChange={setModalOpen}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <UserCircle className="h-5 w-5 text-primary" strokeWidth={1.75} />
              Patient Details
            </DialogTitle>
          </DialogHeader>

          {loadingPt ? (
            <div className="flex items-center justify-center py-10">
              <Loader2 className="h-6 w-6 animate-spin text-primary" />
            </div>
          ) : patient ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mt-1">
              {[
                { label: "Full Name",       value: `${patient.firstName} ${patient.lastName}` },
                { label: "Phone",           value: patient.phoneNumber },
                { label: "Date of Birth",   value: patient.dateOfBirth },
                { label: "Gender",          value: patient.gender },
                { label: "Blood Group",     value: patient.bloodGroup?.replace("_", " ") },
                { label: "Allergies",       value: patient.allergies      || "None reported", full: true },
                { label: "Medical History", value: patient.medicalHistory || "None reported", full: true },
                { label: "Medications",     value: patient.medications    || "None reported", full: true },
              ].map(({ label, value, full }) => (
                <div key={label} className={full ? "col-span-2" : ""}>
                  <p className="text-xs font-semibold uppercase tracking-wider text-slate-400 mb-0.5">{label}</p>
                  <p className="text-sm text-slate-800">{value || "—"}</p>
                </div>
              ))}
            </div>
          ) : null}
        </DialogContent>
      </Dialog>
    </AppShell>
  );
};

export default DoctorAppointments;