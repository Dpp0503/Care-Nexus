import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useSelector, useDispatch } from "react-redux";
import { toast } from "sonner";
import { Loader2, ArrowLeft, Calendar, FileText, CheckCircle, ShieldCheck } from "lucide-react";
import { motion } from "framer-motion";

import { setPatient, unsetPatient } from "../../../slice/patientSlice";
import { updatePatientProfile } from "../../../axios/updatePatientProfile";
import deletePatient from "../../../axios/Patient/deletePatient.js";
import { getPatientAppointments } from "../../../axios/Appointment/getPatientAppointments.js";
import { patientGetMyPrescriptions } from "../../../axios/Prescription/patientGetMyPrescriptions.js";
import { AppShell } from "../../shared/AppShell.jsx";
import { patientNavItems } from "../../shared/navConfigs.js";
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

function ProfileStatsPanel({ formData, appointmentsCount, prescriptionsCount }) {
  const fields = Object.values(formData);
  const filledFields = fields.filter(val => val && String(val).trim() !== "").length;
  const completionPct = Math.round((filledFields / fields.length) * 100);

  return (
    <div className="space-y-6">
      {/* Profile Completion Card */}
      <div className="rounded-2xl border border-slate-200 bg-white shadow-sm overflow-hidden p-6">
        <h3 className="text-sm font-bold text-slate-900 mb-4 uppercase tracking-wide">Profile Completion</h3>
        <div className="flex items-center justify-between mb-2">
          <span className="text-3xl font-bold text-slate-900">{completionPct}%</span>
          <div className="h-12 w-12 rounded-full flex items-center justify-center relative">
            <svg className="absolute inset-0 w-full h-full -rotate-90">
              <circle cx="24" cy="24" r="20" fill="none" strokeWidth="4" stroke="currentColor" className="text-slate-100" />
              <circle 
                cx="24" cy="24" r="20" 
                fill="none" 
                strokeWidth="4" 
                stroke="currentColor" 
                className="text-primary"
                strokeDasharray="125.6"
                strokeDashoffset={125.6 - (125.6 * completionPct) / 100}
                strokeLinecap="round"
              />
            </svg>
            <CheckCircle className="h-5 w-5 text-primary" />
          </div>
        </div>
      </div>

      {/* Importance of Completion Card (Separate Tab) */}
      <div className="rounded-2xl border border-emerald-100 bg-emerald-50/50 shadow-sm overflow-hidden p-5">
        <h3 className="text-sm font-bold text-emerald-900 mb-2">Why Complete Your Profile?</h3>
        <p className="text-xs text-emerald-700 mb-4">A complete medical profile allows doctors to provide safer, more accurate care.</p>
        
        <div className="space-y-3">
          <div className="flex items-start gap-2 text-xs text-emerald-800">
            <ShieldCheck className="h-4 w-4 text-emerald-600 flex-shrink-0 mt-0.5" />
            <div>
              <span className="font-semibold block">Faster Booking</span>
              <span className="opacity-80">Skip manual data entry for future visits.</span>
            </div>
          </div>
          <div className="flex items-start gap-2 text-xs text-emerald-800">
            <ShieldCheck className="h-4 w-4 text-emerald-600 flex-shrink-0 mt-0.5" />
            <div>
              <span className="font-semibold block">Accurate Diagnosis</span>
              <span className="opacity-80">Doctors see your full clinical history instantly.</span>
            </div>
          </div>
          <div className="flex items-start gap-2 text-xs text-emerald-800">
            <ShieldCheck className="h-4 w-4 text-emerald-600 flex-shrink-0 mt-0.5" />
            <div>
              <span className="font-semibold block">Streamlined Claims</span>
              <span className="opacity-80">Prevents insurance rejections due to missing info.</span>
            </div>
          </div>
        </div>
      </div>

      {/* Stats Card */}
      <div className="rounded-2xl border border-slate-200 bg-gradient-to-b from-white to-slate-50/80 shadow-sm overflow-hidden divide-y divide-slate-100">
        <div className="p-5 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 rounded-full bg-blue-50 text-blue-600 flex items-center justify-center">
              <Calendar className="h-5 w-5" />
            </div>
            <div>
              <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">Appointments</p>
              <p className="text-lg font-bold text-slate-900">{appointmentsCount}</p>
            </div>
          </div>
        </div>
        <div className="p-5 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 rounded-full bg-emerald-50 text-emerald-600 flex items-center justify-center">
              <FileText className="h-5 w-5" />
            </div>
            <div>
              <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">Prescriptions</p>
              <p className="text-lg font-bold text-slate-900">{prescriptionsCount}</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export const ProfileCompleteComponent = () => {
  const dispatch  = useDispatch();
  const navigate  = useNavigate();
  const patient   = useSelector((s) => s.patient);

  const [loading, setLoading] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [formData, setFormData] = useState({
    firstName:     patient.firstName     || "",
    lastName:      patient.lastName      || "",
    phoneNumber:   patient.phoneNumber   || "",
    address:       patient.address       || "",
    gender:        patient.gender        || "",
    dateOfBirth:   patient.dateOfBirth   || "",
    bloodGroup:    patient.bloodGroup    || "",
    allergies:     patient.allergies     || "",
    medicalHistory:patient.medicalHistory|| "",
    medications:   patient.medications   || "",
    surgeries:     patient.surgeries     || "",
    familyHistory: patient.familyHistory || "",
  });

  const [appointmentsCount, setAppointmentsCount] = useState(0);
  const [prescriptionsCount, setPrescriptionsCount] = useState(0);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const apptRes = await getPatientAppointments();
        if (Array.isArray(apptRes.data)) {
          setAppointmentsCount(apptRes.data.length);
        }
      } catch (err) {
        console.error(err);
      }

      try {
        const presRes = await patientGetMyPrescriptions();
        if (Array.isArray(presRes.data)) {
          setPrescriptionsCount(presRes.data.length);
        }
      } catch (err) {
        console.error(err);
      }
    };
    fetchStats();
  }, []);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await updatePatientProfile(formData);
      if (res.status === 200) {
        dispatch(setPatient(res.data));
        toast.success("Profile updated successfully.");
        navigate("/home/patient");
      } else {
        toast.error("Failed to update profile.");
      }
    } catch {
      toast.error("Failed to update profile. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteAccount = async () => {
    setDeleting(true);
    try {
      const res = await deletePatient(patient.id);
      if (res.status === 200) {
        dispatch(unsetPatient());
        toast.success("Account deleted successfully.");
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
      navItems={patientNavItems}
      brand="CareNexus"
      breadcrumb={[
        { label: "Patient Portal", path: "/home/patient" },
        { label: "My Profile" },
      ]}
    >
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start w-full max-w-6xl">
        <div className="lg:col-span-2 space-y-6 max-w-2xl">
        {/* Back link */}
        <button
          onClick={() => navigate("/home/patient")}
          className="inline-flex items-center gap-1.5 text-sm text-slate-500 hover:text-slate-800 transition-colors"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to dashboard
        </button>

        <div>
          <h1 className="text-xl font-bold text-slate-900">My Medical Profile</h1>
          <p className="text-sm text-slate-500 mt-0.5">Keep your details accurate for the best clinical care.</p>
        </div>

        <motion.form
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.25 }}
          onSubmit={handleSubmit}
          className="space-y-6"
        >
          {/* Personal Information */}
          <div className="rounded-2xl border border-slate-100 bg-white shadow-sm overflow-hidden">
            <div className="px-6 py-4 border-b border-slate-100">
              <h2 className="text-sm font-semibold text-slate-900">Personal Information</h2>
            </div>
            <div className="px-6 py-5 grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Field label="First Name">
                <input
                  name="firstName"
                  type="text"
                  value={formData.firstName}
                  onChange={handleChange}
                  placeholder="e.g. John"
                  required
                  className={inputCls()}
                />
              </Field>
              <Field label="Last Name">
                <input
                  name="lastName"
                  type="text"
                  value={formData.lastName}
                  onChange={handleChange}
                  placeholder="e.g. Doe"
                  required
                  className={inputCls()}
                />
              </Field>
              <Field label="Phone Number">
                <input
                  name="phoneNumber"
                  type="tel"
                  value={formData.phoneNumber}
                  onChange={handleChange}
                  placeholder="e.g. 9876543210"
                  required
                  className={inputCls()}
                />
              </Field>
              <Field label="Date of Birth">
                <input
                  name="dateOfBirth"
                  type="date"
                  value={formData.dateOfBirth}
                  onChange={handleChange}
                  className={inputCls()}
                />
              </Field>
              <Field label="Gender">
                <select
                  name="gender"
                  value={formData.gender}
                  onChange={handleChange}
                  className={inputCls()}
                >
                  <option value="">Select gender</option>
                  <option value="MALE">Male</option>
                  <option value="FEMALE">Female</option>
                  <option value="OTHER">Other</option>
                </select>
              </Field>
              <Field label="Blood Group">
                <select
                  name="bloodGroup"
                  value={formData.bloodGroup}
                  onChange={handleChange}
                  className={inputCls()}
                >
                  <option value="">Select blood group</option>
                  {["A_POSITIVE","A_NEGATIVE","B_POSITIVE","B_NEGATIVE",
                    "AB_POSITIVE","AB_NEGATIVE","O_POSITIVE","O_NEGATIVE"].map((bg) => (
                    <option key={bg} value={bg}>{bg.replace("_", " ")}</option>
                  ))}
                </select>
              </Field>
              <Field label="Address">
                <input
                  name="address"
                  type="text"
                  value={formData.address}
                  onChange={handleChange}
                  placeholder="Full residential address"
                  className={inputCls("sm:col-span-2")}
                />
              </Field>
            </div>
          </div>

          {/* Clinical History */}
          <div className="rounded-2xl border border-slate-100 bg-white shadow-sm overflow-hidden">
            <div className="px-6 py-4 border-b border-slate-100">
              <h2 className="text-sm font-semibold text-slate-900">Clinical History</h2>
              <p className="text-xs text-slate-500 mt-0.5">This information is shared with your consulting doctors.</p>
            </div>
            <div className="px-6 py-5 space-y-4">
              <Field label="Known Allergies">
                <input
                  name="allergies"
                  type="text"
                  value={formData.allergies}
                  onChange={handleChange}
                  placeholder="e.g. Penicillin, Peanuts — leave blank if none"
                  className={inputCls()}
                />
              </Field>
              <Field label="General Medical History">
                <textarea
                  name="medicalHistory"
                  value={formData.medicalHistory}
                  onChange={handleChange}
                  rows={3}
                  placeholder="List chronic conditions, past illnesses..."
                  className={inputCls("resize-none")}
                />
              </Field>
              <Field label="Current Medications">
                <textarea
                  name="medications"
                  value={formData.medications}
                  onChange={handleChange}
                  rows={3}
                  placeholder="Prescriptions and OTC drugs..."
                  className={inputCls("resize-none")}
                />
              </Field>
              <Field label="Past Surgeries">
                <input
                  name="surgeries"
                  type="text"
                  value={formData.surgeries}
                  onChange={handleChange}
                  placeholder="e.g. Appendectomy (2018)"
                  className={inputCls()}
                />
              </Field>
              <Field label="Family Medical History">
                <input
                  name="familyHistory"
                  type="text"
                  value={formData.familyHistory}
                  onChange={handleChange}
                  placeholder="e.g. History of Diabetes"
                  className={inputCls()}
                />
              </Field>
            </div>
          </div>

          {/* Actions */}
          <div className="flex items-center justify-end gap-3">
            <button
              type="button"
              onClick={() => navigate("/home/patient")}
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
        </motion.form>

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
      <div className="lg:col-span-1 block mt-8 lg:mt-0 lg:sticky lg:top-6">
        <ProfileStatsPanel 
          formData={formData} 
          appointmentsCount={appointmentsCount} 
          prescriptionsCount={prescriptionsCount} 
        />
      </div>

      </div>

      <ConfirmDialog
        open={deleteOpen}
        onOpenChange={setDeleteOpen}
        title="Delete your account?"
        description="This will permanently delete your patient profile, appointments, prescriptions, and bills. This cannot be undone."
        confirmText="Delete Account"
        variant="danger"
        onConfirm={handleDeleteAccount}
        loading={deleting}
      />
    </AppShell>
  );
};

export default ProfileCompleteComponent;