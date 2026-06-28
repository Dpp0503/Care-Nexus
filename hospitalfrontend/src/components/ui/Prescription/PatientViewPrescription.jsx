import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { ArrowLeft, Activity, Pill, Stethoscope, BadgeCheck, Calendar, Clock, Building2, UserCheck, HeartPulse, Info } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

import { patientGetPrescriptionById } from "../../../axios/Prescription/patientGetPrescriptionById";
import patientGetAppointmentById from "../../../axios/Appointment/patientGetAppointmentById";
import patientGetDoctorById from "../../../axios/Patient/patientGetDoctorById";

import { AppShell } from "../../shared/AppShell.jsx";
import { patientNavItems } from "../../shared/navConfigs.js";
import { TableSkeleton } from "../../shared/Skeletons.jsx";
import { ErrorState, EmptyState } from "../../shared/EmptyState.jsx";

function formatTime(slot) {
  if (slot == null) return "N/A";
  const a = slot >= 12 ? "PM" : "AM";
  const h = slot % 12 || 12;
  return `${h}:00 ${a}`;
}

export const PatientViewPrescription = () => {
  const { prescriptionId } = useParams();
  const navigate = useNavigate();
  
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [prescription, setPrescription] = useState(null);
  const [appointment, setAppointment] = useState(null);
  const [doctor, setDoctor] = useState(null);
  
  const [activeTab, setActiveTab] = useState("prescription");

  useEffect(() => {
    const fetchAll = async () => {
      if (!prescriptionId || prescriptionId === "not-found") {
        setLoading(false);
        setPrescription(null);
        return;
      }
      try {
        setLoading(true);
        const res = await patientGetPrescriptionById(prescriptionId);
        if (res.status === 200) {
          setPrescription(res.data);
          
          if (res.data.appointmentId) {
            const appRes = await patientGetAppointmentById(res.data.appointmentId);
            if (appRes.status === 200) {
              setAppointment(appRes.data);
              
              if (appRes.data.doctorId) {
                const docRes = await patientGetDoctorById(appRes.data.doctorId);
                if (docRes.status === 200) {
                  setDoctor(docRes.data);
                }
              }
            }
          }
        } else {
          setError(res.message || "Failed to fetch prescription");
        }
      } catch (err) {
        setError(err.message || "Failed to fetch prescription");
      } finally {
        setLoading(false);
      }
    };
    if (prescriptionId) fetchAll();
  }, [prescriptionId]);

  return (
    <AppShell
      navItems={patientNavItems}
      brand="CareNexus"
      breadcrumb={[
        { label: "Patient Portal", path: "/home/patient" },
        { label: "Appointments", path: "/patient/appointments" },
        { label: "View Prescription" },
      ]}
    >
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start w-full max-w-6xl">
        <div className="lg:col-span-2 space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <button
                onClick={() => navigate("/patient/appointments")}
                className="mb-2 inline-flex items-center gap-1.5 text-sm text-slate-500 hover:text-slate-800 transition-colors"
              >
                <ArrowLeft className="h-4 w-4" /> Back to appointments
              </button>
              <h1 className="text-xl font-bold text-slate-900">Medical Prescription</h1>
              {prescriptionId !== 'not-found' && (
                <p className="text-sm text-slate-500 mt-0.5">Document Ref: #{prescriptionId}</p>
              )}
            </div>
            
            <div className="flex items-center gap-1.5 rounded-full bg-blue-50 px-3 py-1.5 text-xs font-bold text-blue-700 tracking-wide border border-blue-100">
              <BadgeCheck className="h-4 w-4" />
              ISSUED BY CLINIC
            </div>
          </div>

          {loading ? (
            <TableSkeleton rows={3} cols={1} />
          ) : error ? (
            <ErrorState message={error} onRetry={() => window.location.reload()} />
          ) : !prescription ? (
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.3 }}
              className="rounded-3xl border border-slate-100 bg-white p-12 text-center shadow-xl shadow-slate-200/40 relative overflow-hidden"
            >
              <div className="absolute top-0 left-0 w-full h-1.5 bg-gradient-to-r from-slate-200 via-slate-400 to-slate-200"></div>
              
              <div className="mx-auto mb-6 flex h-24 w-24 items-center justify-center rounded-full bg-slate-50 border-8 border-white shadow-sm relative">
                <div className="absolute inset-0 rounded-full border border-slate-100"></div>
                <Stethoscope className="h-10 w-10 text-slate-300" strokeWidth={1.5} />
              </div>
              
              <h2 className="text-2xl font-black tracking-tight text-slate-900 mb-3">No Prescription Available</h2>
              <p className="text-slate-500 max-w-sm mx-auto leading-relaxed">
                Your doctor has not issued a prescription for this appointment yet. Check again later.
              </p>
              
              <div className="mt-8">
                 <button 
                   onClick={() => navigate("/patient/appointments")}
                   className="inline-flex items-center gap-2 rounded-full bg-slate-900 px-6 py-2.5 text-sm font-semibold text-white shadow-md shadow-slate-900/20 hover:bg-slate-800 hover:shadow-lg hover:-translate-y-0.5 transition-all duration-300"
                 >
                   <ArrowLeft className="h-4 w-4" /> Return to Appointments
                 </button>
              </div>
            </motion.div>
          ) : (
            <div className="space-y-6">
              {/* Tabs */}
              <div className="flex space-x-2 border-b border-slate-200">
                <button
                  onClick={() => setActiveTab("prescription")}
                  className={`px-4 py-2.5 text-sm font-medium border-b-2 transition-colors ${
                    activeTab === "prescription"
                      ? "border-primary text-primary"
                      : "border-transparent text-slate-500 hover:text-slate-700"
                  }`}
                >
                  Prescription Details
                </button>
                <button
                  onClick={() => setActiveTab("recovery")}
                  className={`px-4 py-2.5 text-sm font-medium border-b-2 transition-colors ${
                    activeTab === "recovery"
                      ? "border-primary text-primary"
                      : "border-transparent text-slate-500 hover:text-slate-700"
                  }`}
                >
                  Recovery Tips
                </button>
              </div>

              <motion.div
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.25 }}
                className="rounded-2xl border border-slate-100 bg-white shadow-sm overflow-hidden"
              >
                <AnimatePresence mode="wait">
                  {activeTab === "prescription" ? (
                    <motion.div
                      key="prescription"
                      initial={{ opacity: 0, x: -10 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, x: 10 }}
                      transition={{ duration: 0.2 }}
                      className="p-6 space-y-8"
                    >
                      {/* Diagnosis */}
                      <div>
                        <h3 className="mb-2.5 flex items-center gap-1.5 text-xs font-bold text-slate-400 uppercase tracking-wider">
                          <Activity className="h-4 w-4" /> Diagnosis
                        </h3>
                        <div className="rounded-xl bg-slate-50 border border-slate-100 p-4 text-slate-900 font-medium">
                          {prescription.diagnosis || "N/A"}
                        </div>
                      </div>

                      {/* Medications */}
                      <div>
                        <h3 className="mb-2.5 flex items-center gap-1.5 text-xs font-bold text-slate-400 uppercase tracking-wider">
                          <Pill className="h-4 w-4" /> Medications
                        </h3>
                        <div className="rounded-xl bg-sky-50 border border-sky-100 p-4 text-sky-900 whitespace-pre-wrap font-medium leading-relaxed">
                          {prescription.medications || "N/A"}
                        </div>
                      </div>

                      {/* Instructions */}
                      <div>
                        <h3 className="mb-2.5 flex items-center gap-1.5 text-xs font-bold text-slate-400 uppercase tracking-wider">
                          <Stethoscope className="h-4 w-4" /> Doctor's Instructions
                        </h3>
                        <div className="rounded-xl bg-slate-50 border border-slate-100 p-4 text-slate-800 whitespace-pre-wrap leading-relaxed">
                          {prescription.instructions || "N/A"}
                        </div>
                      </div>
                    </motion.div>
                  ) : (
                    <motion.div
                      key="recovery"
                      initial={{ opacity: 0, x: -10 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, x: 10 }}
                      transition={{ duration: 0.2 }}
                      className="p-6 space-y-6"
                    >
                      <div className="flex items-start gap-4 p-4 rounded-xl bg-emerald-50 border border-emerald-100">
                        <HeartPulse className="h-6 w-6 text-emerald-600 flex-shrink-0 mt-0.5" />
                        <div>
                          <h4 className="text-sm font-bold text-emerald-900 mb-1">Rest & Hydration</h4>
                          <p className="text-sm text-emerald-800 leading-relaxed">
                            Ensure you get plenty of rest to help your body heal. Drink at least 8 glasses of water a day unless instructed otherwise.
                          </p>
                        </div>
                      </div>

                      <div className="flex items-start gap-4 p-4 rounded-xl bg-blue-50 border border-blue-100">
                        <Activity className="h-6 w-6 text-blue-600 flex-shrink-0 mt-0.5" />
                        <div>
                          <h4 className="text-sm font-bold text-blue-900 mb-1">Medication Adherence</h4>
                          <p className="text-sm text-blue-800 leading-relaxed">
                            Take all prescribed medications exactly as directed. Do not stop taking them early, even if you start feeling better.
                          </p>
                        </div>
                      </div>

                      <div className="flex items-start gap-4 p-4 rounded-xl bg-orange-50 border border-orange-100">
                        <Info className="h-6 w-6 text-orange-600 flex-shrink-0 mt-0.5" />
                        <div>
                          <h4 className="text-sm font-bold text-orange-900 mb-1">Follow-up Care</h4>
                          <p className="text-sm text-orange-800 leading-relaxed">
                            Monitor your symptoms. If they worsen or you experience severe side effects, contact the clinic immediately.
                          </p>
                        </div>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
                
                <div className="px-6 py-4 bg-slate-50/50 border-t border-slate-100">
                  <p className="text-xs text-slate-500 text-center">This is an officially issued digital medical record.</p>
                </div>
              </motion.div>
            </div>
          )}
        </div>

        {/* Right Panel: Prescribed By */}
        <div className="lg:col-span-1 hidden lg:block sticky top-6">
          {!loading && !error && prescription && (
            <div className="space-y-6">
              <div className="rounded-2xl border border-slate-200 bg-white shadow-sm overflow-hidden">
                <div className="p-4 border-b border-slate-100 bg-slate-50/50">
                  <h3 className="text-sm font-bold text-slate-900 uppercase tracking-wide">Prescribed By</h3>
                </div>
                
                <div className="p-5 space-y-5">
                  {doctor ? (
                    <div className="flex items-center gap-3">
                      <div className="h-10 w-10 rounded-full bg-primary/10 text-primary flex items-center justify-center">
                        <UserCheck className="h-5 w-5" />
                      </div>
                      <div>
                        <p className="text-sm font-bold text-slate-900">Dr. {doctor.name}</p>
                        <p className="text-xs text-slate-500">{doctor.specialization || "Doctor"}</p>
                      </div>
                    </div>
                  ) : (
                    <p className="text-sm text-slate-500">Doctor details not available</p>
                  )}

                  <div className="h-px bg-slate-100 w-full" />

                  {appointment ? (
                    <div className="space-y-4">
                      {appointment.departmentName && (
                        <div>
                          <p className="text-xs font-semibold uppercase tracking-wider text-slate-400 mb-1 flex items-center gap-1.5">
                            <Building2 className="h-3.5 w-3.5" /> Department
                          </p>
                          <p className="text-sm font-medium text-slate-800">{appointment.departmentName}</p>
                        </div>
                      )}
                      
                      <div>
                        <p className="text-xs font-semibold uppercase tracking-wider text-slate-400 mb-1 flex items-center gap-1.5">
                          <Calendar className="h-3.5 w-3.5" /> Date
                        </p>
                        <p className="text-sm font-medium text-slate-800">{appointment.appointmentDate}</p>
                      </div>

                      <div>
                        <p className="text-xs font-semibold uppercase tracking-wider text-slate-400 mb-1 flex items-center gap-1.5">
                          <Clock className="h-3.5 w-3.5" /> Time
                        </p>
                        <p className="text-sm font-medium text-slate-800">{formatTime(appointment.hourSlot)}</p>
                      </div>
                    </div>
                  ) : (
                    <p className="text-sm text-slate-500">Appointment details not available</p>
                  )}
                </div>
              </div>

              {/* Space filler - Health tip widget */}
              <div className="rounded-2xl border border-blue-200 bg-gradient-to-br from-blue-50 to-indigo-50 p-5">
                <div className="flex items-center gap-2 mb-3">
                  <div className="h-8 w-8 rounded-full bg-blue-100 text-blue-600 flex items-center justify-center">
                    <Activity className="h-4 w-4" />
                  </div>
                  <h3 className="text-sm font-bold text-blue-900">Daily Wellness</h3>
                </div>
                <p className="text-sm text-blue-800 leading-relaxed mb-4">
                  Consistency is key to a fast recovery. Taking your medications at the same time each day helps maintain a steady level of the drug in your body.
                </p>
                <div className="inline-flex items-center gap-1 text-xs font-bold text-blue-600 bg-white/60 px-2.5 py-1 rounded-full border border-blue-100">
                  <HeartPulse className="h-3 w-3" /> Stay Healthy
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </AppShell>
  );
};

export default PatientViewPrescription;