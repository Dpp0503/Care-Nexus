import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";

import getPatientAppointments from "../../../axios/Appointment/getPatientAppointments.js";
import downloadPatientReport from "../../../axios/Appointment/downloadPatientReport.js";
import { toast } from "sonner";
import { AppShell } from "../../shared/AppShell.jsx";
import { patientNavItems } from "../../shared/navConfigs.js";
import { StatusBadge } from "../../shared/StatusBadge.jsx";
import { DataTable } from "../../shared/DataTable.jsx";
import { EmptyState, ErrorState } from "../../shared/EmptyState.jsx";
import { TableSkeleton } from "../../shared/Skeletons.jsx";

function formatTime(hourSlot) {
  if (hourSlot == null) return "N/A";
  const ampm = hourSlot >= 12 ? "PM" : "AM";
  const h    = hourSlot % 12 || 12;
  const nh   = (hourSlot + 1) % 24;
  const nampm = nh >= 12 ? "PM" : "AM";
  const nh12  = nh % 12 || 12;
  return `${h}:00 ${ampm} – ${nh12}:00 ${nampm}`;
}

export const PatientAppointments = () => {
  const navigate = useNavigate();
  const [loading,      setLoading]      = useState(true);
  const [error,        setError]        = useState("");
  const [appointments, setAppointments] = useState([]);

  const fetchData = async () => {
    setLoading(true);
    setError("");
    try {
      const res = await getPatientAppointments();
      if (res.status === 200) setAppointments(res.data);
    } catch (e) {
      setError(e.message || "Failed to load appointments.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchData(); }, []);

  const handleDownloadPdf = async (id) => {
    try {
      toast.loading("Generating PDF...", { id: "pdf-toast" });
      const res = await downloadPatientReport(id);
      
      const blob = new Blob([res.data], { type: 'application/pdf' });
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `patient_report_${id}.pdf`);
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      
      toast.success("PDF downloaded successfully!", { id: "pdf-toast" });
    } catch (e) {
      console.error(e);
      toast.error("Failed to download PDF.", { id: "pdf-toast" });
    }
  };

  const columns = [
    {
      key: "doctorName",
      header: "Doctor",
      sortable: true,
      render: (val, row) => (
        <span className="font-medium text-slate-800">
          Dr. {val || `ID ${row.doctorId}`}
        </span>
      ),
    },
    {
      key: "appointmentDate",
      header: "Date & Time",
      sortable: true,
      render: (val, row) => (
        <div>
          <div className="font-medium text-slate-800">{val}</div>
          <div className="text-xs text-slate-500 mt-0.5">{formatTime(row.hourSlot)}</div>
        </div>
      ),
    },
    {
      key: "reason",
      header: "Reason",
      render: (val) => (
        <span className="text-slate-600 max-w-[200px] block truncate" title={val}>{val || "—"}</span>
      ),
    },
    {
      key: "status",
      header: "Status",
      sortable: true,
      render: (val) => <StatusBadge status={val} type="appointment" />,
    },
    {
      key: "id",
      header: "Actions",
      render: (_val, row) => (
        <div className="flex items-center gap-2 flex-wrap">
          <button
            onClick={() => navigate(`/patient/view-appointment/${row.id}`)}
            className="rounded-md border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 transition-colors"
          >
            View
          </button>

          {row.prescriptionId && (
            <button
              onClick={() => navigate(`/patient/view-prescription/${row.prescriptionId}`)}
              className="rounded-md border border-teal-200 bg-teal-50 px-3 py-1.5 text-xs font-medium text-teal-700 hover:bg-teal-100 transition-colors"
            >
              Prescription
            </button>
          )}

          {row.status === "Pending_Payment" && (
            <button
              onClick={() => navigate(`/patient/pay-bills/${row.id}`)}
              className="rounded-md bg-primary px-3 py-1.5 text-xs font-medium text-white hover:bg-primary/90 transition-colors"
            >
              Pay Bill
            </button>
          )}

          {row.status === "Completed" && (
            <button
              onClick={() => handleDownloadPdf(row.id)}
              className="rounded-md border border-indigo-200 bg-indigo-50 px-3 py-1.5 text-xs font-medium text-indigo-700 hover:bg-indigo-100 transition-colors"
            >
              Download PDF
            </button>
          )}
        </div>
      ),
    },
  ];

  return (
    <AppShell
      navItems={patientNavItems}
      brand="CareNexus"
      breadcrumb={[
        { label: "Patient Portal", path: "/home/patient" },
        { label: "Appointments" },
      ]}
      actions={
        <button
          onClick={() => navigate("/departments")}
          className="rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-white hover:bg-primary/90 transition-colors"
        >
          + Book Appointment
        </button>
      }
    >
      <div className="space-y-4">
        <div>
          <h1 className="text-xl font-bold text-slate-900">My Appointments</h1>
          <p className="text-sm text-slate-500 mt-0.5">All your past and upcoming visits</p>
        </div>

        {loading && <TableSkeleton rows={6} cols={5} />}

        {!loading && error && (
          <ErrorState message={error} onRetry={fetchData} />
        )}

        {!loading && !error && appointments.length === 0 && (
          <EmptyState
            type="appointments"
            title="No appointments yet"
            message="You haven't booked any appointments. Browse our departments to find a doctor."
            action={
              <button
                onClick={() => navigate("/departments")}
                className="rounded-lg bg-primary px-4 py-2 text-sm font-medium text-white hover:bg-primary/90 transition-colors"
              >
                Browse Departments
              </button>
            }
          />
        )}

        {!loading && !error && appointments.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.25 }}
          >
            <DataTable columns={columns} data={appointments} />
          </motion.div>
        )}
      </div>
    </AppShell>
  );
};

export default PatientAppointments;