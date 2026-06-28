import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { ArrowLeft, Edit, Activity, Pill, Stethoscope, FileCheck } from "lucide-react";
import { motion } from "framer-motion";

import getPrescriptionById from "../../../axios/Prescription/getPrescriptionById.js";
import { AppShell } from "../../shared/AppShell.jsx";
import { doctorNavItems } from "../../shared/navConfigs.js";
import { TableSkeleton } from "../../shared/Skeletons.jsx";
import { ErrorState } from "../../shared/EmptyState.jsx";

export const ViewPrescription = () => {
  const { prescriptionId } = useParams();
  const navigate = useNavigate();
  const [prescription, setPrescription] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchPrescription = async () => {
      try {
        setLoading(true);
        const response = await getPrescriptionById(prescriptionId);
        if (response.status === 200) {
          setPrescription(response.data);
        } else {
          setError("Failed to fetch prescription details.");
        }
      } catch {
        setError("An error occurred while fetching prescription.");
      } finally {
        setLoading(false);
      }
    };
    if (prescriptionId) fetchPrescription();
  }, [prescriptionId]);

  return (
    <AppShell
      navItems={doctorNavItems}
      brand="CareNexus"
      breadcrumb={[
        { label: "Doctor Portal", path: "/home/doctor" },
        { label: "Appointments", path: "/doctor/appointments" },
        { label: "View Prescription" },
      ]}
    >
      <div className="max-w-3xl space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <button
              onClick={() => navigate("/doctor/appointments")}
              className="mb-2 inline-flex items-center gap-1.5 text-sm text-slate-500 hover:text-slate-800 transition-colors"
            >
              <ArrowLeft className="h-4 w-4" /> Back to appointments
            </button>
            <h1 className="text-xl font-bold text-slate-900">Clinical Prescription</h1>
            <p className="text-sm text-slate-500 mt-0.5">Document ID: #{prescriptionId}</p>
          </div>
          
          <div className="flex items-center gap-2 rounded-full bg-emerald-50 px-3 py-1.5 text-xs font-bold text-emerald-700 tracking-wide border border-emerald-100">
            <FileCheck className="h-4 w-4" />
            SIGNED & SAVED
          </div>
        </div>

        {loading ? (
          <TableSkeleton rows={3} cols={1} />
        ) : error ? (
          <ErrorState message={error} />
        ) : prescription ? (
          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.25 }}
            className="rounded-2xl border border-slate-100 bg-white shadow-sm overflow-hidden"
          >
            <div className="p-6 space-y-8">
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
                <div className="rounded-xl bg-sky-50/50 border border-sky-100 p-4 text-sky-900 whitespace-pre-wrap font-medium leading-relaxed">
                  {prescription.medications || "N/A"}
                </div>
              </div>

              {/* Instructions */}
              <div>
                <h3 className="mb-2.5 flex items-center gap-1.5 text-xs font-bold text-slate-400 uppercase tracking-wider">
                  <Stethoscope className="h-4 w-4" /> Clinical Instructions
                </h3>
                <div className="rounded-xl bg-slate-50 border border-slate-100 p-4 text-slate-800 whitespace-pre-wrap leading-relaxed">
                  {prescription.instructions || "N/A"}
                </div>
              </div>
            </div>

            <div className="px-6 py-4 border-t border-slate-100 bg-slate-50/50 flex flex-wrap items-center gap-3">
              <button
                onClick={() => navigate(`/doctor/update-prescription/${prescription.id}`, { state: { prescription } })}
                className="flex items-center gap-2 rounded-lg bg-primary px-5 py-2.5 text-sm font-semibold text-white hover:bg-primary/90 transition-colors"
              >
                <Edit className="h-4 w-4" /> Update Record
              </button>
            </div>
          </motion.div>
        ) : null}
      </div>
    </AppShell>
  );
};

export default ViewPrescription;
