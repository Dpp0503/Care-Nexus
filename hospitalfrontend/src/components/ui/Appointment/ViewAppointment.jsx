import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { toast } from "sonner";
import { Calendar, Clock, Stethoscope, Building2, IndianRupee, ArrowLeft, RefreshCw, CheckCircle2, Circle, Check, UserCheck, Pill, CreditCard } from "lucide-react";
import { motion } from "framer-motion";

import patientGetAppointmentById from "../../../axios/Appointment/patientGetAppointmentById";
import patientGetDoctorById from "../../../axios/Patient/patientGetDoctorById";
import patientCancelAppointment from "../../../axios/Appointment/patientCancelAppointment";
import downloadPatientReport from "../../../axios/Appointment/downloadPatientReport.js";

import { AppShell } from "../../shared/AppShell.jsx";
import { patientNavItems } from "../../shared/navConfigs.js";
import { StatusBadge } from "../../shared/StatusBadge.jsx";
import { ConfirmDialog } from "../../shared/ConfirmDialog.jsx";
import { ErrorState } from "../../shared/EmptyState.jsx";
import SkeletonPulse from "../../shared/Skeletons.jsx";

function formatTime(slot) {
  if (slot == null) return "N/A";
  const a = slot >= 12 ? "PM" : "AM";
  const h = slot % 12 || 12;
  return `${h}:00 ${a}`;
}

function InfoBlock({ label, children }) {
  return (
    <div>
      <p className="text-xs font-semibold uppercase tracking-wider text-slate-400 mb-1">{label}</p>
      <div className="text-sm font-medium text-slate-800">{children}</div>
    </div>
  );
}

function JourneyTracker({ status }) {
  const steps = [
    { id: "Scheduled", label: "Scheduled" },
    { id: "Consultation", label: "Consultation" },
    { id: "Pending_Payment", label: "Pending Payment" },
    { id: "Completed", label: "Completed" }
  ];

  let currentStepIndex = 0;
  if (status === "Completed") currentStepIndex = 3;
  else if (status === "Pending_Payment") currentStepIndex = 2;
  else if (status === "Scheduled") currentStepIndex = 0;
  else if (status === "Cancelled") currentStepIndex = -1;

  if (status === "Cancelled") {
    return (
      <div className="rounded-2xl border border-red-100 bg-red-50/50 p-5">
        <p className="text-sm font-semibold text-red-800">Appointment Cancelled</p>
      </div>
    );
  }

  return (
    <div className="rounded-2xl border border-slate-200 bg-white shadow-sm p-6">
      <h3 className="text-sm font-bold text-slate-900 mb-4 uppercase tracking-wide">Journey Tracker</h3>
      <div className="space-y-4">
        {steps.map((step, idx) => {
          const isCompleted = idx <= currentStepIndex;
          const isCurrent = idx === currentStepIndex;
          return (
            <div key={step.id} className="flex flex-col relative">
              <div className="flex items-center gap-3">
                <div className="relative z-10 flex h-6 w-6 items-center justify-center rounded-full bg-white">
                  {isCompleted ? (
                    <CheckCircle2 className={`h-5 w-5 ${isCurrent ? 'text-primary' : 'text-emerald-500'}`} />
                  ) : (
                    <Circle className="h-4 w-4 text-slate-300" />
                  )}
                </div>
                <span className={`text-sm font-medium ${isCompleted ? 'text-slate-900' : 'text-slate-400'}`}>
                  {step.label}
                </span>
              </div>
              {idx < steps.length - 1 && (
                <div className={`absolute left-3 top-6 w-px h-6 -ml-[0.5px] ${idx < currentStepIndex ? 'bg-emerald-500' : 'bg-slate-200'}`} />
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}

function AppointmentSidePanel({ appointment, doctor }) {
  if (!appointment) return null;

  return (
    <div className="space-y-6">
      <JourneyTracker status={appointment.status} />

      {/* Next Action / Checklist */}
      {(appointment.status === "Scheduled") && (
        <div className="rounded-2xl border border-blue-100 bg-blue-50/50 p-5">
          <h3 className="text-sm font-bold text-blue-900 mb-2">Before Your Visit</h3>
          <ul className="space-y-2 mt-3">
            <li className="flex items-start gap-2 text-xs text-blue-800">
              <Check className="h-4 w-4 text-blue-600 flex-shrink-0" />
              <span>Carry Insurance Card</span>
            </li>
            <li className="flex items-start gap-2 text-xs text-blue-800">
              <Check className="h-4 w-4 text-blue-600 flex-shrink-0" />
              <span>Bring Previous Reports</span>
            </li>
            <li className="flex items-start gap-2 text-xs text-blue-800">
              <Check className="h-4 w-4 text-blue-600 flex-shrink-0" />
              <span>Arrive 15 Minutes Early</span>
            </li>
          </ul>
        </div>
      )}

      {/* Doctor Quick Card */}
      {doctor && (
        <div className="rounded-2xl border border-slate-200 bg-white shadow-sm p-5 flex items-center gap-4">
          <div className="h-12 w-12 rounded-full bg-primary/10 text-primary flex items-center justify-center">
            <UserCheck className="h-6 w-6" />
          </div>
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">Your Doctor</p>
            <p className="text-sm font-bold text-slate-900">Dr. {doctor.name}</p>
            <p className="text-xs text-slate-500">{doctor.specialization}</p>
          </div>
        </div>
      )}

      {/* Billing Information */}
      {["Completed", "Pending_Payment"].includes(appointment.status) && doctor && (
        <div className="rounded-2xl border border-slate-200 bg-white shadow-sm overflow-hidden">
          <div className="p-4 border-b border-slate-100 bg-slate-50/50">
            <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
              <CreditCard className="h-4 w-4 text-slate-500" /> Billing Information
            </h3>
          </div>
          <div className="p-4 space-y-3">
            <div className="flex justify-between items-center text-sm">
              <span className="text-slate-500">Consultation Fee</span>
              <span className="font-medium text-slate-900">₹{doctor.consultationFee}</span>
            </div>
            <div className="flex justify-between items-center text-sm">
              <span className="text-slate-500">Payment Status</span>
              {appointment.status === "Completed" ? (
                <span className="flex items-center gap-1 text-emerald-600 font-medium">
                  <CheckCircle2 className="h-3.5 w-3.5" /> Paid
                </span>
              ) : (
                <span className="text-orange-600 font-medium">Pending</span>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Prescription Available */}
      {appointment.prescriptionId && (
        <div className="rounded-2xl border border-emerald-200 bg-emerald-50 p-5">
          <div className="flex items-center gap-3 mb-3">
            <div className="h-8 w-8 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center">
              <Pill className="h-4 w-4" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-emerald-900">Prescription Available</h3>
            </div>
          </div>
          <div className="text-xs text-emerald-800 space-y-1">
            <p><span className="font-semibold">Issued By:</span> Dr. {doctor?.name || "Doctor"}</p>
            <p><span className="font-semibold">Date:</span> {appointment.appointmentDate}</p>
          </div>
        </div>
      )}
    </div>
  );
}

export const ViewAppointment = () => {
  const { id }   = useParams();
  const navigate = useNavigate();

  const [appointment, setAppointment]   = useState(null);
  const [doctor,      setDoctor]        = useState(null);
  const [loading,     setLoading]       = useState(true);
  const [error,       setError]         = useState("");
  const [cancelOpen,  setCancelOpen]    = useState(false);
  const [cancelling,  setCancelling]    = useState(false);

  const fetchAll = async () => {
    setLoading(true);
    setError("");
    try {
      const appRes = await patientGetAppointmentById(id);
      if (appRes.status !== 200) { setError("Appointment not found."); return; }
      setAppointment(appRes.data);

      const docRes = await patientGetDoctorById(appRes.data.doctorId);
      if (docRes.status === 200) setDoctor(docRes.data);
    } catch (e) {
      setError(e.message || "Failed to load appointment details.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchAll(); }, [id]);

  const handleCancel = async () => {
    setCancelling(true);
    try {
      const res = await patientCancelAppointment(id);
      if (res.status === 200) {
        toast.success("Appointment cancelled.");
        navigate("/patient/appointments");
      } else {
        toast.error("Failed to cancel appointment.");
      }
    } catch {
      toast.error("Failed to cancel appointment.");
    } finally {
      setCancelling(false);
      setCancelOpen(false);
    }
  };

  const canModify = appointment &&
    !["Cancelled", "Completed", "Pending_Payment"].includes(appointment.status);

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

  return (
    <AppShell
      navItems={patientNavItems}
      brand="CareNexus"
      breadcrumb={[
        { label: "Patient Portal", path: "/home/patient" },
        { label: "Appointments",   path: "/patient/appointments" },
        { label: `Appointment #${id}` },
      ]}
    >
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start w-full max-w-6xl">
        <div className="lg:col-span-2 space-y-6 max-w-2xl">
          {/* Back link */}
        <button
          onClick={() => navigate("/patient/appointments")}
          className="inline-flex items-center gap-1.5 text-sm text-slate-500 hover:text-slate-800 transition-colors"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to appointments
        </button>

        {/* Loading skeleton */}
        {loading && (
          <div className="rounded-2xl border border-slate-100 bg-white p-6 space-y-4 shadow-sm">
            <SkeletonPulse className="h-6 w-40" />
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {[...Array(4)].map((_, i) => (
                <div key={i} className="space-y-2">
                  <SkeletonPulse className="h-3 w-20" />
                  <SkeletonPulse className="h-5 w-32" />
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Error */}
        {!loading && error && (
          <ErrorState message={error} onRetry={fetchAll} />
        )}

        {/* Content */}
        {!loading && !error && appointment && (
          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.25 }}
            className="rounded-2xl border border-slate-100 bg-white shadow-sm overflow-hidden"
          >
            {/* Header */}
            <div className="flex items-start justify-between px-6 py-5 border-b border-slate-100">
              <div>
                <h1 className="text-lg font-bold text-slate-900">Appointment #{appointment.id}</h1>
                <p className="text-xs text-slate-500 mt-0.5">Booking details and doctor information</p>
              </div>
              <StatusBadge status={appointment.status} type="appointment" />
            </div>

            {/* Details grid */}
            <div className="px-6 py-5 grid grid-cols-1 sm:grid-cols-2 gap-5">
              {doctor && (
                <>
                  <InfoBlock label="Consulting Doctor">
                    <div className="flex items-center gap-2">
                      <Stethoscope className="h-4 w-4 text-primary flex-shrink-0" strokeWidth={1.75} />
                      <span>Dr. {doctor.name}</span>
                    </div>
                    {doctor.specialization && (
                      <p className="text-xs text-primary mt-0.5 ml-6">{doctor.specialization}</p>
                    )}
                  </InfoBlock>

                  <InfoBlock label="Consultation Fee">
                    <div className="flex items-center gap-1.5">
                      <IndianRupee className="h-4 w-4 text-slate-500" strokeWidth={1.75} />
                      <span>₹{doctor.consultationFee}</span>
                    </div>
                  </InfoBlock>
                </>
              )}

              <InfoBlock label="Date">
                <div className="flex items-center gap-2">
                  <Calendar className="h-4 w-4 text-slate-400" strokeWidth={1.75} />
                  {appointment.appointmentDate}
                </div>
              </InfoBlock>

              <InfoBlock label="Time Slot">
                <div className="flex items-center gap-2">
                  <Clock className="h-4 w-4 text-slate-400" strokeWidth={1.75} />
                  {formatTime(appointment.hourSlot)}
                </div>
              </InfoBlock>

              {appointment.departmentName && (
                <InfoBlock label="Department">
                  <div className="flex items-center gap-2">
                    <Building2 className="h-4 w-4 text-slate-400" strokeWidth={1.75} />
                    {appointment.departmentName}
                  </div>
                </InfoBlock>
              )}

              <div className="sm:col-span-2">
                <InfoBlock label="Reason for Visit">
                  <div className="mt-1.5 rounded-lg bg-slate-50 border border-slate-100 px-4 py-3 text-slate-700 leading-relaxed">
                    {appointment.reason}
                  </div>
                </InfoBlock>
              </div>
            </div>

            {/* Footer actions */}
            <div className="flex items-center gap-3 px-6 py-4 border-t border-slate-100 bg-slate-50/40">
              <button
                onClick={() => navigate("/patient/appointments")}
                className="rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 transition-colors"
              >
                Back to list
              </button>

              {canModify && (
                <>
                  <button
                    onClick={() => navigate(`/patient/reschedule-appointment/${id}`)}
                    className="flex items-center gap-1.5 rounded-lg border border-primary/30 bg-primary/5 px-4 py-2 text-sm font-medium text-primary hover:bg-primary/10 transition-colors"
                  >
                    <RefreshCw className="h-3.5 w-3.5" />
                    Reschedule
                  </button>
                  <button
                    onClick={() => setCancelOpen(true)}
                    className="ml-auto rounded-lg border border-red-200 bg-red-50 px-4 py-2 text-sm font-medium text-red-600 hover:bg-red-100 transition-colors"
                  >
                    Cancel Appointment
                  </button>
                </>
              )}

              {(appointment.prescriptionId || appointment.status === "Completed") && (
                <button
                  onClick={() => navigate(`/patient/view-prescription/${appointment.prescriptionId || 'not-found'}`)}
                  className="rounded-lg bg-primary px-4 py-2 text-sm font-medium text-white hover:bg-primary/90 transition-colors"
                >
                  View Prescription
                </button>
              )}

              {appointment.status === "Completed" && (
                <button
                  onClick={() => handleDownloadPdf(appointment.id)}
                  className="rounded-lg border border-indigo-200 bg-indigo-50 px-4 py-2 text-sm font-medium text-indigo-700 hover:bg-indigo-100 transition-colors"
                >
                  Download PDF Report
                </button>
              )}

              {appointment.status === "Pending_Payment" && (
                <button
                  onClick={() => navigate(`/patient/pay-bills/${appointment.id}`)}
                  className="rounded-lg bg-orange-500 px-4 py-2 text-sm font-medium text-white hover:bg-orange-600 transition-colors"
                >
                  Pay Bill
                </button>
              )}
            </div>
          </motion.div>
        )}
        </div>

        <div className="lg:col-span-1 block mt-8 lg:mt-0 lg:sticky lg:top-6">
           <AppointmentSidePanel appointment={appointment} doctor={doctor} />
        </div>
      </div>

      <ConfirmDialog
        open={cancelOpen}
        onOpenChange={setCancelOpen}
        title="Cancel this appointment?"
        description="The appointment will be marked as cancelled. This cannot be undone."
        confirmText="Yes, cancel it"
        variant="danger"
        onConfirm={handleCancel}
        loading={cancelling}
      />
    </AppShell>
  );
};


export default ViewAppointment;