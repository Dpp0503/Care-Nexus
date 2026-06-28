import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useSelector, useDispatch } from "react-redux";
import { toast } from "sonner";
import {
  CalendarDays, Receipt, ShieldCheck,
  Building2, ChevronRight,
  AlertCircle, Clock
} from "lucide-react";
import { motion } from "framer-motion";

import { getPatientProfile } from "../../../axios/getPatientProfile.js";
import getPatientAppointments from "../../../axios/Appointment/getPatientAppointments.js";
import patientGetMyBills from "../../../axios/Bills/patientGetMyBills.js";
import { setPatient } from "../../../slice/patientSlice.js";

import { AppShell } from "../../shared/AppShell.jsx";
import { patientNavItems } from "../../shared/navConfigs.js";
import { StatsCard } from "../../shared/StatsCard.jsx";
import { StatusBadge } from "../../shared/StatusBadge.jsx";
import { PageSkeleton } from "../../shared/Skeletons.jsx";
import { EmptyState } from "../../shared/EmptyState.jsx";

function formatTime(hourSlot) {
  if (hourSlot == null) return "N/A";
  const ampm = hourSlot >= 12 ? "PM" : "AM";
  const h = hourSlot % 12 || 12;
  return `${h}:00 ${ampm}`;
}

function getGreeting() {
  const h = new Date().getHours();
  if (h < 12) return "Good morning";
  if (h < 17) return "Good afternoon";
  return "Good evening";
}

export const PatientHomeComponent = () => {
  const navigate  = useNavigate();
  const dispatch  = useDispatch();
  const patient   = useSelector((s) => s.patient);

  const [isLoading,    setIsLoading]    = useState(true);
  const [appointments, setAppointments] = useState([]);
  const [bills,        setBills]        = useState([]);

  useEffect(() => {
    async function init() {
      try {
        setIsLoading(true);
        const profileRes = await getPatientProfile();
        const profile    = profileRes.data;

        if (!profile.firstName || !profile.lastName || !profile.phoneNumber) {
          navigate("/update-patient-profile");
          return;
        }
        dispatch(setPatient(profile));

        const [appRes, billRes] = await Promise.all([
          getPatientAppointments().catch(() => ({ data: [] })),
          patientGetMyBills().catch(() => ({ data: [] })),
        ]);
        setAppointments(appRes.data || []);
        setBills(billRes.data || []);
      } catch {
        toast.error("Failed to load dashboard. Please refresh.");
      } finally {
        setIsLoading(false);
      }
    }
    init();
  }, [navigate, dispatch]);



  const upcoming    = appointments.filter((a) => a.status === "Scheduled").slice(0, 4);
  const pendingBill = bills.find((b) => b.status === "PENDING" || b.status === "OVERDUE");
  const totalBills  = bills.length;



  return (
    <AppShell
      navItems={patientNavItems}
      brand="CareNexus"
      breadcrumb={[{ label: "Patient Portal" }, { label: "Dashboard" }]}
    >
      {isLoading ? (
        <PageSkeleton cards={3} tableRows={4} tableCols={4} />
      ) : (
        <div className="space-y-6">

          {/* Welcome banner */}
          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3 }}
            className="rounded-2xl bg-primary px-7 py-6 relative overflow-hidden"
          >
            <div className="absolute -top-8 -right-8 w-40 h-40 rounded-full bg-white/5" />
            <div className="absolute bottom-0 right-16 w-24 h-24 rounded-full bg-white/5" />
            <div className="relative z-10">
              <p className="text-primary-foreground/70 text-sm mb-1">{getGreeting()},</p>
              <h1 className="text-2xl font-bold text-white mb-1">
                {patient.firstName || "Patient"}
              </h1>
              <p className="text-primary-foreground/70 text-sm">
                Here's your health summary for today.
              </p>
            </div>
          </motion.div>

          {/* Priority — pending bill */}
          {pendingBill && (
            <motion.div
              initial={{ opacity: 0, x: -6 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.25, delay: 0.1 }}
              className="flex items-center justify-between rounded-xl border border-orange-200 bg-orange-50 px-5 py-4 gap-4"
            >
              <div className="flex items-start gap-3">
                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-orange-100 flex-shrink-0 mt-0.5">
                  <AlertCircle className="h-5 w-5 text-orange-600" strokeWidth={1.75} />
                </div>
                <div>
                  <p className="text-sm font-semibold text-orange-800">Action Required — Pending Bill</p>
                  <p className="text-sm text-orange-600 mt-0.5">
                    ₹{pendingBill.amount} for Appointment #{pendingBill.appointment}
                  </p>
                </div>
              </div>
              <button
                onClick={() => navigate(`/patient/pay-bill/${pendingBill.id}`)}
                className="flex-shrink-0 rounded-lg bg-orange-500 px-4 py-2 text-sm font-semibold text-white hover:bg-orange-600 transition-colors"
              >
                Pay now
              </button>
            </motion.div>
          )}

          {/* Stats row */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <StatsCard
              title="Upcoming"
              value={upcoming.length}
              sub="Scheduled appointments"
              icon={CalendarDays}
              color="teal"
              onClick={() => navigate("/patient/appointments")}
            />
            <StatsCard
              title="Bills"
              value={totalBills}
              sub={pendingBill ? "Payment pending" : "All clear"}
              icon={Receipt}
              color={pendingBill ? "orange" : "green"}
              urgent={!!pendingBill}
              onClick={() => navigate("/patient/my-bills")}
            />
            <StatsCard
              title="Quick Actions"
              value="3"
              sub="Book, insure, update"
              icon={Building2}
              color="blue"
            />
          </div>

          {/* Quick actions */}
          <div>
            <h2 className="text-base font-semibold text-slate-800 mb-3">Quick Actions</h2>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              {[
                { label: "Book Appointment", sub: "Find a doctor and schedule", path: "/departments", icon: CalendarDays },
                { label: "My Insurance",     sub: "View your active coverage",  path: "/patient/insurance", icon: ShieldCheck },
                { label: "My Profile",       sub: "Update your vitals",          path: "/update-patient-profile", icon: Building2 },
              ].map(({ label, sub, path, icon: Icon }) => (
                <button
                  key={path}
                  onClick={() => navigate(path)}
                  className="group flex items-center gap-4 rounded-xl border border-slate-100 bg-white px-5 py-4 text-left shadow-sm hover:shadow-md hover:-translate-y-0.5 transition-all duration-200"
                >
                  <div className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-xl bg-primary/8 group-hover:bg-primary/14 transition-colors">
                    <Icon className="h-5 w-5 text-primary" strokeWidth={1.75} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-medium text-slate-800 text-sm">{label}</p>
                    <p className="text-xs text-slate-500 mt-0.5">{sub}</p>
                  </div>
                  <ChevronRight className="h-4 w-4 text-slate-300 group-hover:text-slate-500 transition-colors flex-shrink-0" />
                </button>
              ))}
            </div>
          </div>

          {/* Upcoming appointments timeline */}
          <div>
            <div className="flex items-center justify-between mb-3">
              <h2 className="text-base font-semibold text-slate-800">Upcoming Appointments</h2>
              <button
                onClick={() => navigate("/patient/appointments")}
                className="text-sm text-primary hover:underline font-medium"
              >
                View all
              </button>
            </div>

            {upcoming.length === 0 ? (
              <EmptyState
                type="appointments"
                title="No upcoming appointments"
                message="You don't have any scheduled visits. Book one to get started."
                action={
                  <button
                    onClick={() => navigate("/departments")}
                    className="rounded-lg bg-primary px-4 py-2 text-sm font-medium text-white hover:bg-primary/90 transition-colors"
                  >
                    Book appointment
                  </button>
                }
              />
            ) : (
              <div className="space-y-2">
                {upcoming.map((a, i) => (
                  <motion.div
                    key={a.id}
                    initial={{ opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: i * 0.05 }}
                    className="flex items-center justify-between rounded-xl border border-slate-100 bg-white px-5 py-4 hover:bg-slate-50/50 transition-colors"
                  >
                    <div className="flex items-center gap-4">
                      <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-teal-50 flex-shrink-0">
                        <Clock className="h-4 w-4 text-teal-600" strokeWidth={1.75} />
                      </div>
                      <div>
                        <p className="text-sm font-semibold text-slate-800">
                          Dr. {a.doctorName || `ID ${a.doctorId}`}
                        </p>
                        <p className="text-xs text-slate-500 mt-0.5">
                          {a.appointmentDate} · {formatTime(a.hourSlot)} · {a.reason}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      <StatusBadge status={a.status} type="appointment" />
                      <button
                        onClick={() => navigate(`/patient/view-appointment/${a.id}`)}
                        className="text-xs font-medium text-primary hover:underline"
                      >
                        View
                      </button>
                    </div>
                  </motion.div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

    </AppShell>
  );
};

export default PatientHomeComponent;