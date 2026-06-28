import { useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { toast } from "sonner";
import { CalendarDays, Clock, FileText, ArrowLeft, Loader2 } from "lucide-react";
import { motion } from "framer-motion";

import createAppointment from "../../../axios/Appointment/createAppointment";
import { AppShell } from "../../shared/AppShell";
import { patientNavItems } from "../../shared/navConfigs";

export const CreateAppointment = () => {
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const { doctorId } = useParams();

  const [form, setForm] = useState({
    appointmentDate: "",
    hourSlot: "9", // Default to 9 AM
    reason: "",
  });

  const onChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      // HTML5 date input returns "YYYY-MM-DD". Backend expects "dd-MM-yyyy"
      const dateParts = form.appointmentDate.split("-");
      if (dateParts.length !== 3) {
        throw new Error("Please select a valid date");
      }
      const formattedDate = `${dateParts[2]}-${dateParts[1]}-${dateParts[0]}`;

      // Backend expects hourSlot as an integer
      const hourSlotInt = parseInt(form.hourSlot, 10);

      // createAppointment expects positional arguments
      const response = await createAppointment(
        Number(doctorId),
        hourSlotInt,
        formattedDate,
        form.reason
      );

      if (response.status === 200) {
        toast.success("Appointment Booked Successfully!");
        setForm({
          appointmentDate: "",
          hourSlot: "9",
          reason: "",
        });
        setTimeout(() => navigate(-1), 1500);
      } else {
        toast.error(response.data || "Failed to book appointment");
      }
    } catch (error) {
      toast.error(error.response?.data || error.message || "An error occurred");
    } finally {
      setLoading(false);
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

  return (
    <AppShell
      role="patient"
      title="Book Appointment"
      navItems={patientNavItems}
    >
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
          <div>
            <h1 className="text-2xl font-bold text-slate-900">Book Visit</h1>
            <p className="text-slate-500">Schedule a consultation with Dr. ID {doctorId}</p>
          </div>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl shadow-sm p-6">
          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Date */}
              <div className="space-y-2">
                <label className="text-sm font-medium text-slate-700 flex items-center gap-2">
                  <CalendarDays className="h-4 w-4 text-slate-400" />
                  Date of Visit
                </label>
                <input
                  type="date"
                  name="appointmentDate"
                  value={form.appointmentDate}
                  onChange={onChange}
                  required
                  className="w-full px-3 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-500 focus:border-transparent transition-all"
                />
              </div>

              {/* Time */}
              <div className="space-y-2">
                <label className="text-sm font-medium text-slate-700 flex items-center gap-2">
                  <Clock className="h-4 w-4 text-slate-400" />
                  Preferred Time Slot
                </label>
                <select
                  name="hourSlot"
                  value={form.hourSlot}
                  onChange={onChange}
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
                  Primary Reason for Visit
                </label>
                <textarea
                  name="reason"
                  value={form.reason}
                  onChange={onChange}
                  required
                  rows={3}
                  placeholder="e.g. Fever, persistent headache, general checkup"
                  className="w-full px-3 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-500 focus:border-transparent transition-all resize-none"
                />
              </div>
            </div>

            <div className="pt-4 border-t border-slate-100 flex justify-end gap-3">
              <button
                type="button"
                onClick={() => navigate(-1)}
                className="px-4 py-2 text-slate-600 hover:bg-slate-100 font-medium rounded-lg transition-colors"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={loading}
                className="flex items-center gap-2 px-6 py-2 bg-teal-600 hover:bg-teal-700 text-white font-medium rounded-lg shadow-sm transition-all disabled:opacity-50"
              >
                {loading && <Loader2 className="h-4 w-4 animate-spin" />}
                Confirm Booking
              </button>
            </div>
          </form>
        </div>
      </motion.div>
    </AppShell>
  );
};

export default CreateAppointment;