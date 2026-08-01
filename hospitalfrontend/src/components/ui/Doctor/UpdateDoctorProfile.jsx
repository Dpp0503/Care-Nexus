import { useState, useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import { toast } from "sonner";
import { Loader2, ArrowLeft, Target, TrendingUp, Calendar, Users, Sparkles, Lightbulb, AlertCircle } from "lucide-react";
import { motion } from "framer-motion";

import updateDoctorProfile from "../../../axios/Doctor/updateDoctorProfile";
import deleteDoctor from "../../../axios/Doctor/deleteDoctorProfile.js";
import getDoctorAppointments from "../../../axios/Appointment/getDoctorAppointments";
import { setDoctor, unsetDoctor } from "../../../slice/doctorSlice";

import { AppShell } from "../../shared/AppShell.jsx";
import { doctorNavItems } from "../../shared/navConfigs.js";
import { ConfirmDialog } from "../../shared/ConfirmDialog.jsx";

function Field({ label, children }) {
  return (
    <div>
      <label className="block text-sm font-medium text-slate-700 mb-1.5">{label}</label>
      {children}
    </div>
  );
}

function inputCls(extra = "") {
  return `w-full rounded-lg border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400
    focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20 transition-all ${extra}`;
}

export const UpdateDoctorProfile = () => {
  const navigate    = useNavigate();
  const dispatch    = useDispatch();
  const doctor      = useSelector((s) => s.doctor);
  const departments = doctor.departments || [];

  const [loading,    setLoading]    = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [deleting,   setDeleting]   = useState(false);

  const [formData, setFormData] = useState({
    name:             doctor.name            || "",
    specialization:   doctor.specialization  || "",
    qualification:    doctor.qualification   || "",
    consultationFee:  doctor.consultationFee || "",
    bio:              doctor.bio             || "",
  });

  const [monthlyStats, setMonthlyStats] = useState({ appointments: 0, patients: 0 });

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const res = await getDoctorAppointments();
        if (res.status === 200 && Array.isArray(res.data)) {
          const currentMonth = new Date().getMonth();
          const currentYear = new Date().getFullYear();
          
          let apptCount = 0;
          const uniquePatients = new Set();
          
          res.data.forEach(app => {
            if (app.appointmentDate) {
              const d = new Date(app.appointmentDate);
              if (d.getMonth() === currentMonth && d.getFullYear() === currentYear) {
                apptCount++;
                if (app.patientId) uniquePatients.add(app.patientId);
              }
            }
          });
          
          setMonthlyStats({ appointments: apptCount, patients: uniquePatients.size });
        }
      } catch (err) {
        // silent fail for stats
      }
    };
    fetchStats();
  }, []);

  const calculateCompletion = () => {
    let filledFields = 0;
    const totalFields = 6;
    if (doctor.name) filledFields++;
    if (doctor.specialization) filledFields++;
    if (doctor.qualification) filledFields++;
    if (doctor.consultationFee) filledFields++;
    if (departments && departments.length > 0) filledFields++;
    if (doctor.bio) filledFields++;
    
    return Math.round((filledFields / totalFields) * 100);
  };
  const completionScore = calculateCompletion();

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await updateDoctorProfile(formData);
      if (res.status === 200) {
        dispatch(setDoctor(res.data));
        toast.success("Profile updated successfully.");
        navigate("/home/doctor");
      } else {
        toast.error(res.message || "Failed to update profile.");
      }
    } catch (err) {
      toast.error(err.message || "Failed to update profile.");
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteAccount = async () => {
    setDeleting(true);
    try {
      const res = await deleteDoctor(doctor.id);
      if (res.status === 200) {
        dispatch(unsetDoctor());
        toast.success("Account deleted.");
        navigate("/logout");
      } else {
        toast.error("Failed to delete account.");
      }
    } catch {
      toast.error("Failed to delete account.");
    } finally {
      setDeleting(false);
      setDeleteOpen(false);
    }
  };

  return (
    <AppShell
      navItems={doctorNavItems}
      brand="CareNexus"
      breadcrumb={[
        { label: "Doctor Portal", path: "/home/doctor" },
        { label: "My Profile" },
      ]}
    >
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start w-full max-w-6xl">
        <div className="lg:col-span-2 space-y-6">
        <button
          onClick={() => navigate("/home/doctor")}
          className="inline-flex items-center gap-1.5 text-sm text-slate-500 hover:text-slate-800 transition-colors"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to dashboard
        </button>

        <div>
          <h1 className="text-xl font-bold text-slate-900">Professional Profile</h1>
          <p className="text-sm text-slate-500 mt-0.5">Keep your clinical details updated for patients and administration.</p>
        </div>

        <motion.form
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.25 }}
          onSubmit={handleSubmit}
          className="space-y-6"
        >
          <div className="rounded-2xl border border-slate-100 bg-white shadow-sm overflow-hidden">
            <div className="px-6 py-4 border-b border-slate-100">
              <h2 className="text-sm font-semibold text-slate-900">Professional Details</h2>
            </div>
            <div className="px-6 py-5 grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="sm:col-span-2">
                <Field label="Full Name">
                  <input
                    name="name"
                    type="text"
                    value={formData.name}
                    onChange={handleChange}
                    placeholder="e.g. John Doe"
                    required
                    className={inputCls()}
                  />
                </Field>
              </div>

              <Field label="Specialization">
                <input
                  name="specialization"
                  type="text"
                  value={formData.specialization}
                  onChange={handleChange}
                  placeholder="e.g. Cardiology"
                  required
                  className={inputCls()}
                />
              </Field>

              <Field label="Qualification">
                <input
                  name="qualification"
                  type="text"
                  value={formData.qualification}
                  onChange={handleChange}
                  placeholder="e.g. MBBS, MD"
                  required
                  className={inputCls()}
                />
              </Field>

              <Field label="Consultation Fee (₹)">
                <input
                  name="consultationFee"
                  type="number"
                  value={formData.consultationFee}
                  onChange={handleChange}
                  placeholder="e.g. 500"
                  required
                  className={inputCls()}
                />
              </Field>

              <div className="sm:col-span-2">
                <Field label="Professional Bio (Optional)">
                  <textarea
                    name="bio"
                    value={formData.bio}
                    onChange={handleChange}
                    placeholder="Briefly describe your clinical experience, philosophy, or focus areas..."
                    rows={4}
                    className={inputCls("resize-none")}
                  />
                </Field>
              </div>

              <div className="sm:col-span-2">
                <Field label="Assigned Departments">
                <input
                  type="text"
                  readOnly
                  value={departments.length > 0 ? departments.map((d) => d.name).join(", ") : "No Departments Assigned"}
                  className={inputCls("bg-slate-50 cursor-not-allowed")}
                />
                <p className="text-xs text-slate-400 mt-1.5">Departments can only be modified by Administrators.</p>
              </Field>
            </div>
          </div>

          {/* Actions */}
          <div className="flex items-center justify-end gap-3">
            <button
              type="button"
              onClick={() => navigate("/home/doctor")}
              disabled={loading}
              className="rounded-lg border border-slate-200 px-5 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-50 transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading}
              className="flex items-center gap-2 rounded-lg bg-primary px-5 py-2.5 text-sm font-semibold text-white hover:bg-primary/90 disabled:opacity-60 transition-colors"
            >
              {loading && <Loader2 className="h-4 w-4 animate-spin" />}
              {loading ? "Saving…" : "Save Profile"}
            </button>
          </div>
          </div>
        </motion.form>
      
        {/* Danger Zone */}
        <div className="pt-8 border-t border-slate-100">
          <h3 className="text-sm font-semibold text-red-600 mb-1">Danger Zone</h3>
          <p className="text-sm text-slate-500 mb-4">Once you delete your account, there is no going back. Please be certain.</p>
          <button
            onClick={() => setDeleteOpen(true)}
            className="rounded-lg border border-red-200 bg-red-50 px-4 py-2 text-sm font-medium text-red-600 hover:bg-red-100 hover:text-red-700 transition-colors"
          >
            Delete Account
          </button>
        </div>
      </div>

      {/* Right Column: Profile Stats */}
      <div className="lg:col-span-1 block mt-8 lg:mt-0 lg:sticky lg:top-6 space-y-6">
        
        {/* Profile Completion */}
        <div className="rounded-2xl border border-slate-200 bg-white shadow-sm p-5">
          <div className="flex items-center justify-between mb-2">
            <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
              <Target className="h-4 w-4 text-primary" /> Profile Completion
            </h3>
            <span className="text-sm font-bold text-primary">{completionScore}%</span>
          </div>
          <div className="h-2 w-full bg-slate-100 rounded-full overflow-hidden mt-3">
            <motion.div 
              initial={{ width: 0 }} 
              animate={{ width: `${completionScore}%` }} 
              transition={{ duration: 1, ease: "easeOut" }}
              className={`h-full rounded-full ${completionScore === 100 ? 'bg-emerald-500' : 'bg-primary'}`} 
            />
          </div>
          {completionScore < 100 && (
            <p className="text-xs text-slate-500 mt-3 flex items-start gap-1.5 leading-relaxed">
              <AlertCircle className="h-3.5 w-3.5 shrink-0 text-amber-500 mt-0.5" />
              Complete your profile to ensure patients can find all necessary information.
            </p>
          )}
        </div>

        {/* This Month Summary */}
        <div className="rounded-2xl border border-slate-200 bg-white shadow-sm overflow-hidden">
          <div className="p-4 border-b border-slate-100 bg-slate-50/50">
            <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
              <TrendingUp className="h-4 w-4 text-emerald-500" /> This Month
            </h3>
          </div>
          <div className="p-5 grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="bg-emerald-50 rounded-xl p-3 border border-emerald-100">
              <div className="flex items-center gap-1.5 text-emerald-700 mb-1">
                <Calendar className="h-3.5 w-3.5" />
                <span className="text-xs font-bold uppercase tracking-wider">Appointments</span>
              </div>
              <p className="text-2xl font-black text-emerald-900">{monthlyStats.appointments}</p>
            </div>
            <div className="bg-blue-50 rounded-xl p-3 border border-blue-100">
              <div className="flex items-center gap-1.5 text-blue-700 mb-1">
                <Users className="h-3.5 w-3.5" />
                <span className="text-xs font-bold uppercase tracking-wider">Patients</span>
              </div>
              <p className="text-2xl font-black text-blue-900">{monthlyStats.patients}</p>
            </div>
          </div>
        </div>

        {/* Tips */}
        <div className="rounded-2xl border border-indigo-100 bg-indigo-50/40 p-5">
          <div className="flex items-center gap-2 mb-4">
            <Sparkles className="h-4 w-4 text-indigo-600" />
            <h3 className="text-sm font-bold text-indigo-900">Clinical Tip</h3>
          </div>
          <div className="bg-white rounded-xl p-4 border border-indigo-100 shadow-sm">
            <h4 className="text-sm font-semibold text-slate-900 flex items-center gap-1.5 mb-2">
              <Lightbulb className="h-4 w-4 text-amber-500" /> The "Teach-Back" Method
            </h4>
            <p className="text-xs text-slate-600 leading-relaxed">
              To ensure patient understanding, ask the patient to explain the treatment plan back to you in their own words. This confirms comprehension and dramatically improves medical adherence.
            </p>
          </div>
        </div>

      </div>
    </div>

      <ConfirmDialog
        open={deleteOpen}
        onOpenChange={setDeleteOpen}
        title="Delete your account?"
        description="This will permanently delete your doctor profile and all associated appointments. This cannot be undone."
        confirmText="Delete Account"
        variant="danger"
        onConfirm={handleDeleteAccount}
        loading={deleting}
      />
    </AppShell>
  );
};

export default UpdateDoctorProfile;