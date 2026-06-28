import { useState, useEffect } from "react";
import { useNavigate, useParams, useLocation } from "react-router-dom";
import { toast } from "sonner";
import { ArrowLeft, Loader2, CalendarDays, Clock, MessageSquare, Banknote } from "lucide-react";
import { motion } from "framer-motion";

import doctorUpdateAppointment from "../../../axios/Appointment/doctorUpdateAppointment";
import { AppShell } from "../../shared/AppShell.jsx";
import { doctorNavItems } from "../../shared/navConfigs.js";
import { StatusBadge } from "../../shared/StatusBadge.jsx";

const ALL_STATUSES = ["Scheduled", "Pending_Payment", "Completed", "Cancelled"];

function formatTime(slot) {
  if (slot == null) return "N/A";
  const a = slot >= 12 ? "PM" : "AM";
  const h = slot % 12 || 12;
  return `${h}:00 ${a}`;
}

export const DoctorUpdateAppointment = () => {
  const navigate    = useNavigate();
  const { id }      = useParams();
  const location    = useLocation();

  const appointment = location.state?.appointment;

  const [loading, setLoading] = useState(false);
  const [error,   setError]   = useState("");
  const [form,    setForm]    = useState({
    status:        "",
    isCashPayment: false,
    amount:        "",
  });

  const availableStatuses = ALL_STATUSES.filter((s) => s !== appointment?.status);

  useEffect(() => {
    if (!appointment) {
      setError("Appointment data not found. Please navigate from the doctor appointments page.");
    }
  }, [appointment]);

  const onChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
    setError("");
  };

  const onCheckboxChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.checked });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.status) {
      setError("Please select a new status.");
      return;
    }

    setLoading(true);
    setError("");
    try {
      const payload = { ...form };
      if (payload.amount !== "" && !isNaN(payload.amount)) {
        payload.amount = parseFloat(payload.amount);
      } else {
        delete payload.amount;
      }

      const res = await doctorUpdateAppointment(payload, id);
      if (res && !res.message?.includes("failed")) {
        toast.success("Appointment status updated.");
        navigate("/doctor/appointments");
      } else {
        setError(res.message || "Failed to update status.");
        toast.error("Failed to update status.");
      }
    } catch (err) {
      const msg = err.response?.data?.message || err.response?.data || err.message || "Update failed.";
      setError(msg);
      toast.error(msg);
    } finally {
      setLoading(false);
    }
  };

  if (!appointment) {
    return (
      <AppShell
        navItems={doctorNavItems}
        brand="CareNexus"
        breadcrumb={[
          { label: "Doctor Portal",  path: "/home/doctor"         },
          { label: "Appointments",   path: "/doctor/appointments" },
          { label: "Update Status"                                 },
        ]}
      >
        <div className="flex flex-col items-center justify-center py-24 text-center">
          <p className="text-sm text-red-600 bg-red-50 border border-red-100 rounded-xl px-6 py-4 max-w-sm mb-4">
            {error || "Appointment data not found."}
          </p>
          <button
            onClick={() => navigate("/doctor/appointments")}
            className="rounded-lg bg-primary px-4 py-2 text-sm font-medium text-white hover:bg-primary/90 transition-colors"
          >
            Back to Appointments
          </button>
        </div>
      </AppShell>
    );
  }

  const showAmountField  = form.status === "Completed" || form.status === "Pending_Payment";
  const showCashCheckbox = form.status === "Completed";

  return (
    <AppShell
      navItems={doctorNavItems}
      brand="CareNexus"
      breadcrumb={[
        { label: "Doctor Portal",  path: "/home/doctor"         },
        { label: "Appointments",   path: "/doctor/appointments" },
        { label: `Update #${id}`                                },
      ]}
    >
      <div className="max-w-2xl space-y-5">
        {/* Back */}
        <button
          onClick={() => navigate("/doctor/appointments")}
          className="inline-flex items-center gap-1.5 text-sm text-slate-500 hover:text-slate-800 transition-colors"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to appointments
        </button>

        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.25 }}
          className="rounded-2xl border border-slate-100 bg-white shadow-sm overflow-hidden"
        >
          {/* Header */}
          <div className="flex items-center justify-between px-6 py-5 border-b border-slate-100">
            <div>
              <h1 className="text-base font-bold text-slate-900">Update Workflow Status</h1>
              <p className="text-xs text-slate-500 mt-0.5">Appointment #{id}</p>
            </div>
            <StatusBadge status={appointment.status} type="appointment" />
          </div>

          {/* Appointment summary */}
          <div className="px-6 py-5 grid grid-cols-1 sm:grid-cols-2 gap-4 border-b border-slate-100 bg-slate-50/40">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-slate-400 mb-1">Date</p>
              <div className="flex items-center gap-2 text-sm font-medium text-slate-800">
                <CalendarDays className="h-4 w-4 text-slate-400" strokeWidth={1.75} />
                {appointment.appointmentDate}
              </div>
            </div>
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-slate-400 mb-1">Time</p>
              <div className="flex items-center gap-2 text-sm font-medium text-slate-800">
                <Clock className="h-4 w-4 text-slate-400" strokeWidth={1.75} />
                {formatTime(appointment.hourSlot)}
              </div>
            </div>
            <div className="sm:col-span-2">
              <p className="text-xs font-semibold uppercase tracking-wider text-slate-400 mb-1">Reason for Visit</p>
              <div className="flex items-start gap-2 text-sm text-slate-700">
                <MessageSquare className="h-4 w-4 text-slate-400 mt-0.5 flex-shrink-0" strokeWidth={1.75} />
                <span>{appointment.reason}</span>
              </div>
            </div>
          </div>

          {/* Update form */}
          <form onSubmit={handleSubmit} className="px-6 py-5 space-y-4">
            {/* Status select */}
            <div>
              <label htmlFor="status" className="block text-sm font-medium text-slate-700 mb-1.5">
                New Status <span className="text-red-500">*</span>
              </label>
              <select
                id="status"
                name="status"
                value={form.status}
                onChange={onChange}
                required
                className="w-full rounded-lg border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20 transition-all"
              >
                <option value="" disabled>Select new status…</option>
                {availableStatuses.map((s) => (
                  <option key={s} value={s}>{s.replace("_", " ")}</option>
                ))}
              </select>
            </div>

            {/* Amount field */}
            {showAmountField && (
              <div>
                <label htmlFor="amount" className="block text-sm font-medium text-slate-700 mb-1.5">
                  Custom Bill Amount (₹)
                </label>
                <div className="relative">
                  <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 text-sm">₹</span>
                  <input
                    id="amount"
                    type="number"
                    name="amount"
                    value={form.amount}
                    onChange={onChange}
                    placeholder="Leave empty for default doctor fee"
                    className="w-full rounded-lg border border-slate-200 bg-white pl-8 pr-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20 transition-all"
                  />
                </div>
                <p className="mt-1 text-xs text-slate-500">Leave blank to use the doctor's standard consultation fee.</p>
              </div>
            )}

            {/* Cash payment checkbox */}
            {showCashCheckbox && (
              <div className="rounded-xl bg-teal-50 border border-teal-200 px-4 py-4">
                <label className="flex items-start gap-3 cursor-pointer">
                  <input
                    type="checkbox"
                    name="isCashPayment"
                    checked={form.isCashPayment}
                    onChange={onCheckboxChange}
                    className="mt-0.5 h-4 w-4 rounded border-slate-300 accent-primary"
                  />
                  <div>
                    <p className="text-sm font-semibold text-teal-800 flex items-center gap-1.5">
                      <Banknote className="h-4 w-4" strokeWidth={1.75} />
                      Patient is paying with cash
                    </p>
                    <p className="text-xs text-teal-600 mt-1 leading-relaxed">
                      If unchecked, a pending bill will be generated for the patient to pay via their portal (Razorpay or Insurance).
                    </p>
                  </div>
                </label>
              </div>
            )}

            {error && (
              <p role="alert" className="text-sm text-red-600 bg-red-50 border border-red-100 rounded-lg px-3 py-2">
                {error}
              </p>
            )}

            <div className="flex items-center gap-3 pt-2 border-t border-slate-100">
              <button
                type="button"
                onClick={() => navigate("/doctor/appointments")}
                disabled={loading}
                className="rounded-lg border border-slate-200 px-5 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-50 transition-colors"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={loading || !form.status}
                className="flex flex-1 items-center justify-center gap-2 rounded-lg bg-primary px-5 py-2.5 text-sm font-semibold text-white hover:bg-primary/90 disabled:opacity-60 transition-colors"
              >
                {loading && <Loader2 className="h-4 w-4 animate-spin" />}
                {loading ? "Updating…" : "Update Status"}
              </button>
            </div>
          </form>
        </motion.div>
      </div>
    </AppShell>
  );
};

export default DoctorUpdateAppointment;