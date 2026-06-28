import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { toast } from "sonner";
import { CalendarDays, Clock, FileText, ArrowLeft, Loader2, AlertCircle } from "lucide-react";
import { motion } from "framer-motion";

import patientGetAppointmentById from "../../../axios/Appointment/patientGetAppointmentById";
import patientGetDoctorById from "../../../axios/Patient/patientGetDoctorById";
import patientUpdateAppointment from "../../../axios/Appointment/patientUpdateAppointment";
import { AppShell } from "../../shared/AppShell";
import { patientNavItems } from "../../shared/navConfigs";
import { PageSkeleton } from "../../shared/Skeletons";
import { StatusBadge } from "../../shared/StatusBadge";

export const PatientUpdateAppointment = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [appointment, setAppointment] = useState(null);
  const [doctor, setDoctor] = useState(null);
  
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  const [formData, setFormData] = useState({
    doctorId: "",
    hourSlot: "",
    reason: "",
    appointmentDate: "",
  });

  const fetchDoctorById = async (doctorId) => {
    try {
      const res = await patientGetDoctorById(doctorId);
      if (res.status === 200) {
        setDoctor(res.data);
      }
    } catch (error) {
      console.error("Failed to fetch doctor", error);
    }
  };

  const fetchAppointment = async () => {
    try {
      setLoading(true);
      const res = await patientGetAppointmentById(id);
      if (res.status === 200) {
        setAppointment(res.data);
        setFormData({
          doctorId: res.data.doctorId,
          hourSlot: res.data.hourSlot,
          reason: res.data.reason,
          appointmentDate: res.data.appointmentDate,
        });
        await fetchDoctorById(res.data.doctorId);
      } else {
        toast.error(res.message || "Failed to fetch appointment");
      }
    } catch (error) {
      toast.error(error.message || "Failed to fetch appointment");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAppointment();
  }, [id]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      setSubmitting(true);
      
      const res = await patientUpdateAppointment(
        id,
        formData.doctorId,
        parseInt(formData.hourSlot),
        formData.reason,
        appointment.status,
        formData.appointmentDate
      );

      if (res.status === 200) {
        toast.success("Appointment rescheduled successfully");
        navigate("/patient/appointments");
      } else {
        toast.error(res.message || "Failed to update appointment");
      }
    } catch (error) {
      toast.error(
        error.response?.data?.message || 
        error.response?.data || 
        error.message || 
        "Failed to update appointment"
      );
    } finally {
      setSubmitting(false);
    }
  };

  const timeSlots = [
    { value: 9, label: "9:00 AM - 10:00 AM" },
    { value: 10, label: "10:00 AM - 11:00 AM" },
    { value: 11, label: "11:00 AM - 12:00 PM" },
    { value: 12, label: "12:00 PM - 1:00 PM" },
    { value: 13, label: "1:00 PM - 2:00 PM" },
    { value: 14, label: "2:00 PM - 3:00 PM" },
    { value: 15, label: "3:00 PM - 4:00 PM" },
    { value: 16, label: "4:00 PM - 5:00 PM" },
    { value: 17, label: "5:00 PM - 6:00 PM" },
  ];

  if (loading) return <PageSkeleton />;

  if (appointment && (appointment.status === "COMPLETED" || appointment.status === "PENDING_PAYMENT")) {
    return (
      <AppShell role="patient" title="Reschedule Appointment" navItems={patientNavItems}>
        <div className="flex flex-col items-center justify-center py-20 text-slate-500 max-w-lg mx-auto text-center space-y-4">
          <AlertCircle className="h-16 w-16 text-amber-500 mb-2" />
          <h2 className="text-xl font-bold text-slate-900">Update Restricted</h2>
          <p>
            This appointment is currently <span className="font-bold text-slate-700">{appointment.status.replace("_", " ")}</span> and cannot be modified.
          </p>
          <button
            onClick={() => navigate("/patient/appointments")}
            className="mt-6 px-6 py-2 bg-slate-900 text-white font-medium rounded-lg hover:bg-slate-800 transition-colors"
          >
            Go Back
          </button>
        </div>
      </AppShell>
    );
  }

  return (
    <AppShell role="patient" title="Reschedule Appointment" navItems={patientNavItems}>
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        className="max-w-2xl mx-auto space-y-6"
      >
        <div className="flex items-center space-x-4">
          <button
            onClick={() => navigate(-1)}
            className="p-2 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-full transition-colors"
          >
            <ArrowLeft className="h-5 w-5" />
          </button>
          <div className="flex-1">
            <h1 className="text-2xl font-bold text-slate-900">Reschedule Appointment</h1>
            <p className="text-slate-500">Update your upcoming visit details</p>
          </div>
          {appointment && <StatusBadge status={appointment.status} />}
        </div>

        <div className="bg-white border border-slate-200 rounded-xl shadow-sm overflow-hidden">
          {doctor && (
            <div className="bg-slate-50 p-6 border-b border-slate-100 flex items-center justify-between">
              <div>
                <div className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1">Consulting Doctor</div>
                <div className="text-slate-900 font-medium">Dr. {doctor.name}</div>
                <div className="text-sm text-slate-500">{doctor.specialization}</div>
              </div>
            </div>
          )}

          <div className="p-6">
            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* Date */}
                <div className="space-y-2">
                  <label className="text-sm font-medium text-slate-700 flex items-center gap-2">
                    <CalendarDays className="h-4 w-4 text-slate-400" />
                    New Date
                  </label>
                  <input
                    type="date"
                    value={
                      formData.appointmentDate.includes("-") &&
                      formData.appointmentDate.split("-")[0].length === 2
                        ? formData.appointmentDate.split("-").reverse().join("-")
                        : formData.appointmentDate
                    }
                    onChange={(e) => setFormData({ ...formData, appointmentDate: e.target.value })}
                    required
                    className="w-full px-3 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-500 focus:border-transparent transition-all"
                  />
                </div>

                {/* Time */}
                <div className="space-y-2">
                  <label className="text-sm font-medium text-slate-700 flex items-center gap-2">
                    <Clock className="h-4 w-4 text-slate-400" />
                    New Time Slot
                  </label>
                  <select
                    value={formData.hourSlot}
                    onChange={(e) => setFormData({ ...formData, hourSlot: e.target.value })}
                    required
                    className="w-full px-3 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-500 focus:border-transparent transition-all bg-white"
                  >
                    {timeSlots.map((slot) => (
                      <option key={slot.value} value={slot.value}>
                        {slot.label}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Reason */}
                <div className="space-y-2 md:col-span-2">
                  <label className="text-sm font-medium text-slate-700 flex items-center gap-2">
                    <FileText className="h-4 w-4 text-slate-400" />
                    Updated Reason for Visit
                  </label>
                  <input
                    type="text"
                    value={formData.reason}
                    onChange={(e) => setFormData({ ...formData, reason: e.target.value })}
                    required
                    className="w-full px-3 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-500 focus:border-transparent transition-all"
                  />
                </div>
              </div>

              <div className="pt-6 border-t border-slate-100 flex justify-end gap-3">
                <button
                  type="button"
                  onClick={() => navigate("/patient/appointments")}
                  className="px-4 py-2 text-slate-600 hover:bg-slate-100 font-medium rounded-lg transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="flex items-center gap-2 px-6 py-2 bg-teal-600 hover:bg-teal-700 text-white font-medium rounded-lg shadow-sm transition-all disabled:opacity-50"
                >
                  {submitting && <Loader2 className="h-4 w-4 animate-spin" />}
                  Confirm Reschedule
                </button>
              </div>
            </form>
          </div>
        </div>
      </motion.div>
    </AppShell>
  );
};

export default PatientUpdateAppointment;