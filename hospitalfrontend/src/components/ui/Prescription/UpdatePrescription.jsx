import { useState, useEffect } from "react";
import { useParams, useNavigate, useLocation } from "react-router-dom";
import { toast } from "sonner";
import { Loader2, ArrowLeft, Pill, Activity, Stethoscope } from "lucide-react";
import { motion } from "framer-motion";

import updatePrescription from "../../../axios/Prescription/updatePrescription.js";
import getPrescriptionById from "../../../axios/Prescription/getPrescriptionById.js";

import { AppShell } from "../../shared/AppShell.jsx";
import { doctorNavItems } from "../../shared/navConfigs.js";

function inputCls(extra = "") {
  return `w-full rounded-lg border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400
    focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20 transition-all ${extra}`;
}

export const UpdatePrescription = () => {
  const { prescriptionId } = useParams();
  const navigate = useNavigate();
  const location = useLocation();

  const [loading, setLoading] = useState(false);
  const [initialFetchLoading, setInitialFetchLoading] = useState(true);
  const [formData, setFormData] = useState({
    diagnosis: "",
    instructions: "",
    medications: "",
  });

  useEffect(() => {
    const fetchPrescription = async () => {
      try {
        if (location.state?.prescription) {
          const p = location.state.prescription;
          setFormData({
            diagnosis: p.diagnosis || "",
            instructions: p.instructions || "",
            medications: p.medications || "",
          });
          setInitialFetchLoading(false);
          return;
        }

        const response = await getPrescriptionById(prescriptionId);
        if (response.status === 200) {
          const p = response.data;
          setFormData({
            diagnosis: p.diagnosis || "",
            instructions: p.instructions || "",
            medications: p.medications || "",
          });
        } else {
          toast.error("Failed to fetch prescription details.");
        }
      } catch {
        toast.error("An error occurred while fetching prescription.");
      } finally {
        setInitialFetchLoading(false);
      }
    };

    if (prescriptionId) fetchPrescription();
  }, [prescriptionId, location.state]);

  const onChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleUpdatePrescription = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const response = await updatePrescription(prescriptionId, formData);
      if (response.status === 200) {
        toast.success("Prescription updated successfully");
        navigate(`/doctor/view-prescription/${prescriptionId}`);
      } else {
        toast.error("Failed to update prescription.");
      }
    } catch {
      toast.error("An error occurred while updating the prescription.");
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
        { label: "Update Prescription" },
      ]}
    >
      <div className="max-w-3xl space-y-6">
        <button
          onClick={() => navigate(`/doctor/view-prescription/${prescriptionId}`)}
          className="inline-flex items-center gap-1.5 text-sm text-slate-500 hover:text-slate-800 transition-colors"
        >
          <ArrowLeft className="h-4 w-4" /> Back to record
        </button>

        <div>
          <h1 className="text-xl font-bold text-slate-900">Update Prescription</h1>
          <p className="text-sm text-slate-500 mt-0.5">Document ID: #{prescriptionId}</p>
        </div>

        {initialFetchLoading ? (
          <div className="h-[400px] rounded-2xl border border-slate-100 bg-white animate-pulse" />
        ) : (
          <motion.form
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.25 }}
            onSubmit={handleUpdatePrescription}
            className="rounded-2xl border border-slate-100 bg-white shadow-sm overflow-hidden"
          >
            <div className="px-6 py-4 border-b border-slate-100 bg-slate-50/50">
              <h2 className="text-sm font-semibold text-slate-900">Modify Clinical Record</h2>
              <p className="text-xs text-slate-500 mt-0.5">Please ensure accuracy before saving changes.</p>
            </div>

            <div className="px-6 py-5 space-y-5">
              <div>
                <label className="mb-1.5 flex items-center gap-1.5 text-sm font-medium text-slate-700">
                  <Activity className="h-4 w-4 text-slate-400" /> Diagnosis
                </label>
                <input
                  type="text"
                  name="diagnosis"
                  value={formData.diagnosis}
                  onChange={onChange}
                  className={inputCls()}
                  required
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
                  rows="4"
                  className={inputCls("resize-y")}
                  required
                />
              </div>

              <div>
                <label className="mb-1.5 flex items-center gap-1.5 text-sm font-medium text-slate-700">
                  <Stethoscope className="h-4 w-4 text-slate-400" /> Clinical Instructions
                </label>
                <textarea
                  name="instructions"
                  value={formData.instructions}
                  onChange={onChange}
                  rows="4"
                  className={inputCls("resize-y")}
                  required
                />
              </div>
            </div>

            <div className="px-6 py-4 border-t border-slate-100 bg-slate-50 flex items-center justify-end gap-3">
              <button
                type="button"
                onClick={() => navigate(`/doctor/view-prescription/${prescriptionId}`)}
                disabled={loading}
                className="rounded-lg border border-slate-200 bg-white px-5 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-50 transition-colors"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={loading}
                className="flex items-center gap-2 rounded-lg bg-primary px-5 py-2.5 text-sm font-semibold text-white hover:bg-primary/90 disabled:opacity-60 transition-colors"
              >
                {loading && <Loader2 className="h-4 w-4 animate-spin" />}
                {loading ? "Saving..." : "Save Changes"}
              </button>
            </div>
          </motion.form>
        )}
      </div>
    </AppShell>
  );
};

export default UpdatePrescription;
