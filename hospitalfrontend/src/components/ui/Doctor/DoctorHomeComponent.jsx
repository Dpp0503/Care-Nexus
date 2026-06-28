import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useSelector, useDispatch } from "react-redux";
import { toast } from "sonner";
import {
  CalendarDays, Clock, Stethoscope,
  ChevronRight, UserCircle
} from "lucide-react";
import { motion } from "framer-motion";

import getDoctorProfile from "../../../axios/Doctor/getDoctorProfile.js";
import getDoctorAppointments from "../../../axios/Appointment/getDoctorAppointments.js";
import { setDoctor } from "../../../slice/doctorSlice.js";


import { AppShell } from "../../shared/AppShell.jsx";
import { doctorNavItems } from "../../shared/navConfigs.js";
import { StatsCard } from "../../shared/StatsCard.jsx";
import { StatusBadge } from "../../shared/StatusBadge.jsx";
import { PageSkeleton } from "../../shared/Skeletons.jsx";
import { EmptyState } from "../../shared/EmptyState.jsx";

function formatTime(slot) {
  if (slot == null) return "N/A";
  const a = slot >= 12 ? "PM" : "AM";
  const h = slot % 12 || 12;
  return `${h}:00 ${a}`;
}

function getGreeting() {
  const h = new Date().getHours();
  if (h < 12) return "Good morning";
  if (h < 17) return "Good afternoon";
  return "Good evening";
}

export const DoctorHomeComponent = () => {
  const navigate  = useNavigate();
  const dispatch  = useDispatch();
  const doctor    = useSelector((s) => s.doctor);

  const [isLoading,    setIsLoading]    = useState(true);
  const [appointments, setAppointments] = useState([]);

  useEffect(() => {
    async function init() {
      try {
        setIsLoading(true);
        const profileRes = await getDoctorProfile();
        dispatch(setDoctor(profileRes.data));

        const appRes = await getDoctorAppointments().catch(() => ({ data: [] }));
        setAppointments(appRes.data || []);
      } catch {
        toast.error("Failed to load dashboard. Please refresh.");
      } finally {
        setIsLoading(false);
      }
    }
    init();
  }, [dispatch]);



  const today        = new Date().toISOString().split("T")[0];
  const todayAppts   = appointments.filter((a) => a.appointmentDate === today);
  const scheduled    = appointments.filter((a) => a.status === "Scheduled");
  const upcoming     = scheduled.slice(0, 5);



  return (
    <AppShell
      navItems={doctorNavItems}
      brand="CareNexus"
      breadcrumb={[{ label: "Doctor Portal" }, { label: "Dashboard" }]}
    >
      {isLoading ? (
        <PageSkeleton cards={2} tableRows={4} tableCols={4} />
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
            <div className="relative z-10 flex items-start justify-between gap-4 flex-wrap">
              <div>
                <p className="text-primary-foreground/70 text-sm mb-1">{getGreeting()},</p>
                <h1 className="text-2xl font-bold text-white mb-1">
                  Dr. {doctor.name || "Doctor"}
                </h1>
                {doctor.specialization && (
                  <p className="text-primary-foreground/70 text-sm">{doctor.specialization}</p>
                )}
              </div>
              <div className="flex items-center gap-2 rounded-xl bg-white/15 px-4 py-2 backdrop-blur-sm border border-white/15">
                <Stethoscope className="h-4 w-4 text-white/80" strokeWidth={1.75} />
                <span className="text-sm font-medium text-white">Consultation: ₹{doctor.consultationFee}</span>
              </div>
            </div>
          </motion.div>

          {/* Stats */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <StatsCard
              title="Today's Appointments"
              value={todayAppts.length}
              sub={todayAppts.length === 0 ? "No patients today" : "Scheduled today"}
              icon={Clock}
              color="teal"
              onClick={() => navigate("/doctor/appointments")}
            />
            <StatsCard
              title="Upcoming"
              value={scheduled.length}
              sub="Total scheduled visits"
              icon={CalendarDays}
              color="blue"
              onClick={() => navigate("/doctor/appointments")}
            />
            <StatsCard
              title="Total Appointments"
              value={appointments.length}
              sub="All time"
              icon={UserCircle}
              color="slate"
            />
          </div>

          {/* Quick links */}
          <div>
            <h2 className="text-base font-semibold text-slate-800 mb-3">Quick Actions</h2>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              {[
                { label: "View All Appointments", sub: "Manage your schedule",    path: "/doctor/appointments",   icon: CalendarDays },
                { label: "My Profile",            sub: "Update your details",     path: "/update-doctor-profile", icon: UserCircle   },
                { label: "Salary History",         sub: "View your compensation", path: "/doctor/salary",         icon: Stethoscope  },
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
                  <ChevronRight className="h-4 w-4 text-slate-300 group-hover:text-slate-500 flex-shrink-0" />
                </button>
              ))}
            </div>
          </div>

          {/* Upcoming schedule */}
          <div>
            <div className="flex items-center justify-between mb-3">
              <h2 className="text-base font-semibold text-slate-800">Upcoming Patients</h2>
              <button
                onClick={() => navigate("/doctor/appointments")}
                className="text-sm text-primary hover:underline font-medium"
              >
                View all
              </button>
            </div>

            {upcoming.length === 0 ? (
              <EmptyState
                type="appointments"
                title="No upcoming appointments"
                message="Your schedule is clear. Enjoy some downtime."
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
                          Appt #{a.id}
                        </p>
                        <p className="text-xs text-slate-500 mt-0.5">
                          {a.appointmentDate} · {formatTime(a.hourSlot)} · {a.reason}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      <StatusBadge status={a.status} type="appointment" />
                      <button
                        onClick={() => navigate(`/doctor/update-appointment/${a.id}`, { state: { appointment: a } })}
                        className="text-xs font-medium text-primary hover:underline"
                      >
                        Update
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

export default DoctorHomeComponent;