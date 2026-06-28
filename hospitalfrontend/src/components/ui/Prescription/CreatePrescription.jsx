import { useState, useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { toast } from "sonner";
import { Loader2, ArrowLeft, Stethoscope, FileText, Pill, Activity } from "lucide-react";
import { motion } from "framer-motion";

import createPrescription from "../../../axios/Prescription/createPrescription.js";
import getDoctorAppointments from "../../../axios/Appointment/getDoctorAppointments.js";
import getPatientDetails from "../../../axios/Doctor/getPatientDetails.js";
import doctorUpdateAppointment from "../../../axios/Appointment/doctorUpdateAppointment.js";

import { AppShell } from "../../shared/AppShell.jsx";
import { doctorNavItems } from "../../shared/navConfigs.js";
import { TableSkeleton } from "../../shared/Skeletons.jsx";
import { ErrorState } from "../../shared/EmptyState.jsx";

function inputCls(extra = "") {
  return `w-full rounded-lg border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400
    focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20 transition-all ${extra}`;
}

export const CreatePrescription = () => {
  const { appointmentId } = useParams();
  const navigate = useNavigate();

  const [loading, setLoading] = useState(false);
  const [pageLoading, setPageLoading] = useState(true);
  const [error, setError] = useState(null);

  const [appointment, setAppointment] = useState(null);
  const [patient, setPatient] = useState(null);
  const [status, setStatus] = useState("");

  const [formData, setFormData] = useState({
    appointmentId: appointmentId,
    diagnosis: "",
    instructions: "",
    medications: "",
  });

  useEffect(() => {
    const fetchDetails = async () => {
      try {
        setPageLoading(true);
        const appRes = await getDoctorAppointments();
        if (appRes.status === 200) {
          const currentApp = appRes.data.find((a) => a.id === parseInt(appointmentId));
          if (currentApp) {
            setAppointment(currentApp);
            setStatus(currentApp.status);

            const patRes = await getPatientDetails(currentApp.patientId);
            if (patRes.status === 200) {
              setPatient(patRes.data);
            }
          } else {
            setError("Appointment not found");
          }
        }
      } catch {
        setError("Failed to load clinical workspace data");
      } finally {
        setPageLoading(false);
      }
    };
    fetchDetails();
  }, [appointmentId]);

  const onChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleStatusChange = async (e) => {
    const newStatus = e.target.value;
    try {
      setPageLoading(true);
      await doctorUpdateAppointment({ status: newStatus }, appointmentId);
      setStatus(newStatus);
      toast.success(`Status updated to ${newStatus.replace("_", " ")}`);
    } catch {
      toast.error("Failed to update status");
    } finally {
      setPageLoading(false);
    }
  };

  const handleCreatePrescription = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const response = await createPrescription(formData);
      if (response.status === 200) {
        toast.success("Prescription signed and saved successfully");
        navigate("/doctor/appointments");
      }
    } catch {
      toast.error("Failed to create prescription");
    } finally {
      setLoading(false);
    }
  };

  return (
    <AppShell
      navItems={doctorNavItems}
      brand="CareNexus"
      breadcrumb={[
        { label: "Doctor Portal", path: "/home/doctor" },
        { label: "Appointments", path: "/doctor/appointments" },
        { label: "Clinical Workspace" },
      ]}
    >
      <div className="space-y-6 max-w-6xl">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <button
              onClick={() => navigate("/doctor/appointments")}
              className="mb-2 inline-flex items-center gap-1.5 text-sm text-slate-500 hover:text-slate-800 transition-colors"
            >
              <ArrowLeft className="h-4 w-4" /> Back to appointments
            </button>
            <h1 className="text-xl font-bold text-slate-900">Clinical Action</h1>
            <p className="text-sm text-slate-500 mt-0.5">
              {appointment?.appointmentDate || "Loading date..."} | Dr. Workspace
            </p>
          </div>

          <div className="flex items-center gap-3">
            <span className="text-sm font-medium text-slate-600">Appointment Status:</span>
            <select
              value={status}
              onChange={handleStatusChange}
              disabled={pageLoading}
              className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm font-medium text-slate-700 shadow-sm outline-none focus:border-primary focus:ring-1 focus:ring-primary disabled:opacity-60"
            >
              <option value="Scheduled">Scheduled</option>
              <option value="Completed">Completed</option>
              <option value="Pending_Payment">Pending Payment</option>
              <option value="Cancelled">Cancelled</option>
            </select>
          </div>
        </div>

        {pageLoading && !appointment ? (
          <TableSkeleton rows={4} cols={3} />
        ) : error ? (
          <ErrorState message={error} />
        ) : (
          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.25 }}
            className="grid grid-cols-1 lg:grid-cols-3 gap-6"
          >
            {/* Left Pane - Patient Overview */}
            <div className="lg:col-span-1 space-y-4">
              <h2 className="text-sm font-semibold text-slate-900 uppercase tracking-wide">Patient Overview</h2>
              {patient ? (
                <div className="rounded-2xl border border-slate-100 bg-slate-50 p-5 space-y-5">
                  <div>
                    <p className="text-xs font-bold text-slate-400 uppercase tracking-wide mb-1">Demographics</p>
                    <p className="text-base font-semibold text-slate-900">{patient.firstName} {patient.lastName}</p>
                    <p className="text-sm text-slate-600 mt-0.5">Age: {patient.age} • Blood: {patient.bloodGroup}</p>
                  </div>
                  <div>
                    <p className="text-xs font-bold text-slate-400 uppercase tracking-wide mb-1">Contact</p>
                    <p className="text-sm text-slate-800">{patient.phoneNumber}</p>
                    <p className="text-sm text-slate-600 mt-0.5">{patient.address}</p>
                  </div>
                  <div>
                    <p className="text-xs font-bold text-slate-400 uppercase tracking-wide mb-1">Medical History</p>
                    <p className="text-sm text-slate-800">{patient.medicalHistory || "None recorded"}</p>
                  </div>
                  <div>
                    <p className="text-xs font-bold text-slate-400 uppercase tracking-wide mb-1">Allergies</p>
                    <p className="text-sm text-rose-600 font-medium">{patient.allergies || "None recorded"}</p>
                  </div>
                </div>
              ) : (
                <div className="rounded-xl border border-slate-100 bg-white p-6 text-center text-sm text-slate-500">
                  Loading patient data...
                </div>
              )}
            </div>

            {/* Right Pane - Clinical Action */}
            <div className="lg:col-span-2 space-y-4">
              <h2 className="text-sm font-semibold text-slate-900 uppercase tracking-wide flex items-center gap-2">
                <FileText className="h-4 w-4 text-primary" /> Create Prescription
              </h2>
              <form
                onSubmit={handleCreatePrescription}
                className="rounded-2xl border border-slate-100 bg-white p-6 shadow-sm space-y-5"
              >
                <div>
                  <label className="mb-1.5 flex items-center gap-1.5 text-sm font-medium text-slate-700">
                    <Activity className="h-4 w-4 text-slate-400" /> Diagnosis
                  </label>
                  <textarea
                    name="diagnosis"
                    value={formData.diagnosis}
                    onChange={onChange}
                    required
                    rows={2}
                    placeholder="Enter clinical diagnosis..."
                    className={inputCls("resize-y")}
                  />
                </div>

                <div>
                  <label className="mb-1.5 flex items-center gap-1.5 text-sm font-medium text-slate-700">
                    <Pill className="h-4 w-4 text-slate-400" /> Medications
                  </label>
                  <textarea
                    name="medications"
                    value={formData.medications}
                    onChange={onChange}
                    required
                    rows={3}
                    placeholder="e.g. Paracetamol 500mg - 1 tab after meals"
                    className={inputCls("resize-y")}
                  />
                </div>

                <div>
                  <label className="mb-1.5 flex items-center gap-1.5 text-sm font-medium text-slate-700">
                    <Stethoscope className="h-4 w-4 text-slate-400" /> Instructions
                  </label>
                  <textarea
                    name="instructions"
                    value={formData.instructions}
                    onChange={onChange}
                    required
                    rows={3}
                    placeholder="Enter specific care instructions..."
                    className={inputCls("resize-y")}
                  />
                </div>

                <div className="pt-4 flex items-center justify-end">
                  <button
                    type="submit"
                    disabled={loading}
                    className="flex items-center gap-2 rounded-lg bg-primary px-5 py-2.5 text-sm font-semibold text-white hover:bg-primary/90 disabled:opacity-60 transition-colors"
                  >
                    {loading && <Loader2 className="h-4 w-4 animate-spin" />}
                    {loading ? "Saving..." : "Sign & Save Prescription"}
                  </button>
                </div>
              </form>
            </div>
          </motion.div>
        )}
      </div>
    </AppShell>
  );
};

export default CreatePrescription;