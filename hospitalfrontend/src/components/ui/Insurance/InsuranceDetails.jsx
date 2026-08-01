import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "sonner";
import { ShieldCheck, ShieldX, Clock, Pencil, Trash2, Plus, Loader2, CreditCard, Zap, Activity } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

import patientGetMyInsurance from "../../../axios/Insurance/patientGetMyInsurance";
import patientAddInsurance from "../../../axios/Insurance/patientAddInsurance";
import patientUpdateInsurance from "../../../axios/Insurance/patientUpdateInsurance";
import { patientDeleteInsurance } from "../../../axios/Insurance/patientDeleteInsurance";
import patientGetBillByStatus from "../../../axios/Bills/patientGetBillByStatus";
import { getPatientProfile } from "../../../axios/getPatientProfile.js";
import InsuranceImg from "../../../assets/Insurance.png";

import { AppShell } from "../../shared/AppShell.jsx";
import { patientNavItems } from "../../shared/navConfigs.js";
import { StatusBadge } from "../../shared/StatusBadge.jsx";
import { ConfirmDialog } from "../../shared/ConfirmDialog.jsx";
import { TableSkeleton } from "../../shared/Skeletons.jsx";
import { EmptyState } from "../../shared/EmptyState.jsx";

function FormField({ label, children }) {
  return (
    <div>
      <label className="block text-sm font-medium text-slate-700 mb-1.5">{label}</label>
      {children}
    </div>
  );
}

function inputClass() {
  return "w-full rounded-lg border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20 transition-all";
}

const TIPS = [
  { id: 1, title: "🛡️ Why Health Insurance Matters", content: "Unexpected medical expenses can arise at any time. Health insurance helps reduce out-of-pocket costs and provides financial protection when you need care." },
  { id: 2, title: "💳 Cashless Treatment Benefits", content: "With approved insurance coverage, eligible hospital expenses can be settled directly through your provider, reducing upfront payments." },
  { id: 3, title: "🚑 Be Prepared for Emergencies", content: "Medical emergencies are unpredictable. Active insurance coverage helps ensure faster access to treatment without immediate financial stress." },
  { id: 4, title: "📋 Know What's Covered", content: "Review your policy benefits regularly to understand covered treatments, consultations, diagnostics, and hospitalization services." },
  { id: 5, title: "🔄 Keep Your Insurance Updated", content: "Outdated policy details can delay claim approvals. Ensure your insurance information is accurate and current." },
  { id: 6, title: "📊 Track Your Coverage", content: "Monitoring used and remaining coverage helps you plan future healthcare expenses and avoid unexpected claim limitations." },
  { id: 7, title: "⏱️ Avoid Claim Processing Delays", content: "Always provide accurate personal information and required documents when submitting insurance requests or claims." },
  { id: 8, title: "👨‍👩‍👧 Protect Your Family", content: "Health insurance helps safeguard both you and your loved ones from significant healthcare expenses during medical emergencies." },
  { id: 9, title: "📅 Review Your Policy Yearly", content: "Healthcare needs change over time. Reviewing your policy annually ensures your coverage still matches your requirements." },
  { id: 10, title: "💊 Prescription Benefits", content: "Some insurance plans may help reduce medication costs. Check your policy details to understand available prescription coverage." },
  { id: 11, title: "🏥 Understanding Claims", content: "Insurance claims are requests submitted to your provider for eligible medical expenses. Keep all medical records for smoother processing." },
  { id: 12, title: "❤️ Preventive Care Matters", content: "Regular checkups and preventive care can help detect health concerns early and support long-term well-being." },
];

function EducationPanel({ insurance }) {
  const [currentTipIndex, setCurrentTipIndex] = useState(0);

  const relevantTips = (() => {
    if (!insurance) return [TIPS[0], TIPS[2], TIPS[7]]; // No Insurance
    if (insurance.status === "PENDING") return [TIPS[6], TIPS[3], TIPS[10]]; // Pending
    return [TIPS[5], TIPS[1], TIPS[9], TIPS[8]]; // Active
  })();

  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentTipIndex((prev) => (prev + 1) % relevantTips.length);
    }, 6000);
    return () => clearInterval(interval);
  }, [relevantTips.length]);

  const activeTip = relevantTips[currentTipIndex];

  return (
    <div className="rounded-2xl border border-slate-200 bg-gradient-to-b from-white to-slate-50/80 shadow-sm overflow-hidden">
      <div className="px-8 py-5 border-b border-slate-100 flex items-center gap-3 bg-white">
        <span className="text-2xl leading-none">💡</span>
        <h2 className="text-base font-bold text-slate-800 tracking-wide uppercase">Insurance Tip</h2>
      </div>
      <div className="p-8 relative min-h-[280px] flex flex-col justify-center">
        <AnimatePresence mode="wait">
          <motion.div
            key={activeTip.id}
            initial={{ opacity: 0, x: 10 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -10 }}
            transition={{ duration: 0.3 }}
            className="pb-8"
          >
            <h3 className="text-lg font-bold text-slate-900 mb-3.5">{activeTip.title}</h3>
            <p className="text-base text-slate-600 leading-relaxed">{activeTip.content}</p>
          </motion.div>
        </AnimatePresence>
        <div className="absolute bottom-6 left-0 right-0 flex justify-center gap-2">
          {relevantTips.map((_, idx) => (
            <div
              key={idx}
              className={`h-2 rounded-full transition-all duration-500 ${
                idx === currentTipIndex ? "w-6 bg-primary" : "w-2 bg-slate-200"
              }`}
            />
          ))}
        </div>
      </div>
    </div>
  );
}

export const InsuranceDetails = () => {
  const navigate = useNavigate();

  const [insurance,  setInsurance]  = useState(null);
  const [loading,    setLoading]    = useState(true);
  const [saving,     setSaving]     = useState(false);
  const [isEditing,  setIsEditing]  = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [deleting,   setDeleting]   = useState(false);
  const [patientId,  setPatientId]  = useState(null);
  const [error,      setError]      = useState("");
  const [claims,     setClaims]     = useState([]);
  const [showAllClaims, setShowAllClaims] = useState(false);

  const [form, setForm] = useState({
    policyNumber: "", provider: "", coverage: "",
    startDate: "", endDate: "", status: "PENDING"
  });

  const fetchData = async () => {
    setLoading(true);
    setError("");
    try {
      const profileRes = await getPatientProfile();
      setPatientId(profileRes.data.id);

      const res = await patientGetMyInsurance();
      if (res.data) {
        setInsurance(res.data);
        setForm({
          policyNumber: res.data.policyNumber,
          provider:     res.data.provider,
          coverage:     res.data.coverage,
          startDate:    res.data.startDate,
          endDate:      res.data.endDate,
          status:       res.data.status,
        });

        try {
          const claimsRes = await patientGetBillByStatus("PAYMENT_INSURANCE");
          setClaims(claimsRes.data || []);
        } catch (err) {
          console.log("No claims or error fetching claims");
        }
      }
    } catch {
      // 404 = no insurance yet, that's fine
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { 
    // eslint-disable-next-line react-hooks/set-state-in-effect
    fetchData(); 
  }, []);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
    setError("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!patientId) {
      toast.error("Patient profile incomplete. Please update your profile first.");
      navigate("/update-patient-profile");
      return;
    }

    setSaving(true);
    setError("");
    try {
      const payload = { ...form, status: "PENDING", patientId };
      let res;
      if (insurance?.id) {
        res = await patientUpdateInsurance(insurance.id, payload);
      } else {
        res = await patientAddInsurance(payload);
      }

      if (res.status === 200) {
        toast.success(insurance ? "Insurance updated — awaiting re-verification." : "Insurance submitted for verification.");
        setIsEditing(false);
        fetchData();
      }
    } catch (err) {
      const msg = err.response?.data?.message || err.response?.data || err.message || "Failed to save insurance.";
      setError(msg);
      toast.error(msg);
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    setDeleting(true);
    try {
      await patientDeleteInsurance(insurance.id);
      setInsurance(null);
      setForm({ policyNumber: "", provider: "", coverage: "", startDate: "", endDate: "", status: "PENDING" });
      setIsEditing(false);
      toast.success("Insurance policy removed.");
    } catch {
      toast.error("Failed to remove insurance policy.");
    } finally {
      setDeleting(false);
      setDeleteOpen(false);
    }
  };

  const usagePct = insurance
    ? Math.min(100, (insurance.totalClaimed / insurance.coverage) * 100)
    : 0;

  const statusIcon = {
    ACTIVE:   <ShieldCheck className="h-5 w-5 text-green-600"  strokeWidth={1.75} />,
    PENDING:  <Clock       className="h-5 w-5 text-amber-500"  strokeWidth={1.75} />,
    REJECTED: <ShieldX     className="h-5 w-5 text-red-500"    strokeWidth={1.75} />,
  };

  return (
    <AppShell
      navItems={patientNavItems}
      brand="CareNexus"
      breadcrumb={[
        { label: "Patient Portal", path: "/home/patient" },
        { label: "Insurance" },
      ]}
    >
      <div className="grid grid-cols-1 lg:grid-cols-5 gap-8 items-start w-full max-w-6xl">
        {/* Main Content Column */}
        <div className="lg:col-span-3 space-y-5 max-w-3xl">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-xl font-bold text-slate-900">My Insurance</h1>
            <p className="text-sm text-slate-500 mt-0.5">Health coverage and billing details</p>
          </div>
          {!insurance && !loading && !isEditing && (
            <button
              onClick={() => setIsEditing(true)}
              className="flex items-center gap-2 rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-white hover:bg-primary/90 transition-colors"
            >
              <Plus className="h-4 w-4" />
              Add Insurance
            </button>
          )}
        </div>

        {loading && <TableSkeleton rows={3} cols={2} />}

        {/* Premium Empty State (No insurance + not editing) */}
        {!loading && !insurance && !isEditing && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="rounded-2xl border border-slate-200 bg-white shadow-sm overflow-hidden"
          >
            <div className="p-8 text-center bg-gradient-to-b from-slate-50/80 to-white">
              <div className="mx-auto w-16 h-16 bg-blue-50 text-blue-600 rounded-full flex items-center justify-center mb-5 ring-8 ring-blue-50/50">
                <ShieldCheck className="h-8 w-8" strokeWidth={1.5} />
              </div>
              <h2 className="text-xl font-bold text-slate-900 mb-2.5 tracking-tight">Secure Your Healthcare Journey</h2>
              <p className="text-slate-500 max-w-sm mx-auto text-sm leading-relaxed mb-8">
                Add your health insurance details to enable direct billing and enjoy a seamless, cashless experience at our facilities.
              </p>
              <button
                onClick={() => setIsEditing(true)}
                className="inline-flex items-center gap-2.5 rounded-xl bg-primary px-8 py-3.5 text-sm font-semibold text-white hover:bg-primary/90 transition-all shadow-sm hover:shadow-md hover:-translate-y-0.5"
              >
                <Plus className="h-4 w-4" />
                Add Insurance Plan
              </button>
            </div>
            
            <div className="grid grid-cols-1 sm:grid-cols-3 divide-y sm:divide-y-0 sm:divide-x divide-slate-100 border-t border-slate-100 bg-slate-50/40">
              <div className="p-6 text-center hover:bg-slate-50 transition-colors">
                <div className="mx-auto w-10 h-10 bg-emerald-50 text-emerald-600 rounded-xl flex items-center justify-center mb-3.5 shadow-sm border border-emerald-100">
                  <CreditCard className="h-5 w-5" strokeWidth={1.75} />
                </div>
                <h3 className="text-sm font-bold text-slate-900 mb-1.5">Cashless Treatments</h3>
                <p className="text-[13px] text-slate-500 leading-relaxed">Direct billing means no out-of-pocket expenses for eligible procedures.</p>
              </div>
              <div className="p-6 text-center hover:bg-slate-50 transition-colors">
                <div className="mx-auto w-10 h-10 bg-indigo-50 text-indigo-600 rounded-xl flex items-center justify-center mb-3.5 shadow-sm border border-indigo-100">
                  <Zap className="h-5 w-5" strokeWidth={1.75} />
                </div>
                <h3 className="text-sm font-bold text-slate-900 mb-1.5">Faster Approvals</h3>
                <p className="text-[13px] text-slate-500 leading-relaxed">Pre-verified insurance ensures rapid processing during emergencies.</p>
              </div>
              <div className="p-6 text-center hover:bg-slate-50 transition-colors">
                <div className="mx-auto w-10 h-10 bg-amber-50 text-amber-600 rounded-xl flex items-center justify-center mb-3.5 shadow-sm border border-amber-100">
                  <Activity className="h-5 w-5" strokeWidth={1.75} />
                </div>
                <h3 className="text-sm font-bold text-slate-900 mb-1.5">Comprehensive Care</h3>
                <p className="text-[13px] text-slate-500 leading-relaxed">Access to premium treatments without immediate financial worry.</p>
              </div>
            </div>
          </motion.div>
        )}

        {/* Form — add or edit */}
        <AnimatePresence>
          {(isEditing || (!loading && !insurance)) && isEditing && (
            <motion.div
              key="form"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.2 }}
              className="rounded-2xl border border-slate-100 bg-white shadow-sm overflow-hidden"
            >
              <div className="px-6 py-5 border-b border-slate-100">
                <h2 className="text-base font-semibold text-slate-900">
                  {insurance ? "Edit Insurance Details" : "Add Health Insurance"}
                </h2>
                <p className="text-sm text-slate-500 mt-0.5">
                  Submitting or editing resets status to Pending for re-verification.
                </p>
              </div>

              <form onSubmit={handleSubmit} className="px-6 py-5 space-y-4">
                <FormField label="Insurance Provider">
                  <input
                    name="provider"
                    type="text"
                    value={form.provider}
                    onChange={handleChange}
                    required
                    placeholder="e.g. Star Health, HDFC Ergo"
                    className={inputClass()}
                  />
                </FormField>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <FormField label="Policy Number">
                    <input
                      name="policyNumber"
                      type="text"
                      value={form.policyNumber}
                      onChange={handleChange}
                      required
                      placeholder="e.g. POL-12345678"
                      className={inputClass()}
                    />
                  </FormField>
                  <FormField label="Coverage Amount (₹)">
                    <input
                      name="coverage"
                      type="number"
                      value={form.coverage}
                      onChange={handleChange}
                      required
                      placeholder="e.g. 500000"
                      className={inputClass()}
                    />
                  </FormField>
                  <FormField label="Valid From">
                    <input
                      name="startDate"
                      type="date"
                      value={form.startDate}
                      onChange={handleChange}
                      required
                      className={inputClass()}
                    />
                  </FormField>
                  <FormField label="Valid To">
                    <input
                      name="endDate"
                      type="date"
                      value={form.endDate}
                      onChange={handleChange}
                      required
                      className={inputClass()}
                    />
                  </FormField>
                </div>

                {error && (
                  <p role="alert" className="text-sm text-red-600 bg-red-50 border border-red-100 rounded-lg px-3 py-2">
                    {error}
                  </p>
                )}

                <div className="flex justify-end gap-3 pt-2 border-t border-slate-100">
                  {insurance && (
                    <button
                      type="button"
                      onClick={() => { setIsEditing(false); setError(""); }}
                      className="rounded-lg border border-slate-200 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 transition-colors"
                    >
                      Cancel
                    </button>
                  )}
                  <button
                    type="submit"
                    disabled={saving}
                    className="flex items-center gap-2 rounded-lg bg-primary px-5 py-2 text-sm font-semibold text-white hover:bg-primary/90 disabled:opacity-60 transition-colors"
                  >
                    {saving && <Loader2 className="h-4 w-4 animate-spin" />}
                    {saving ? "Submitting…" : "Submit for Verification"}
                  </button>
                </div>
              </form>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Insurance details view */}
        {!loading && insurance && !isEditing && (
          <motion.div
            key="details"
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.25 }}
            className="rounded-2xl border border-slate-100 bg-white shadow-sm overflow-hidden"
          >
            {/* Header */}
            <div className={`px-6 py-5 flex items-center justify-between border-b border-slate-100 ${
              insurance.status === "ACTIVE"
                ? "bg-green-50"
                : insurance.status === "REJECTED"
                ? "bg-red-50"
                : "bg-amber-50"
            }`}>
              <div className="flex items-center gap-3">
                {statusIcon[insurance.status] || statusIcon.PENDING}
                <div>
                  <h2 className="text-base font-bold text-slate-900">{insurance.provider}</h2>
                  <p className="text-xs text-slate-500 font-mono mt-0.5">{insurance.policyNumber}</p>
                </div>
              </div>
              <StatusBadge status={insurance.status} type="insurance" />
            </div>

            {/* Info grid */}
            <div className="px-6 py-5 grid grid-cols-1 sm:grid-cols-2 gap-5">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-slate-400 mb-1">Valid From</p>
                <p className="text-sm font-medium text-slate-800">{insurance.startDate}</p>
              </div>
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-slate-400 mb-1">Valid To</p>
                <p className="text-sm font-medium text-slate-800">{insurance.endDate}</p>
              </div>
            </div>

            {/* Coverage meter */}
            <div className="px-6 pb-5">
              <div className="rounded-xl bg-slate-50 border border-slate-100 p-4">
                <p className="text-xs font-semibold uppercase tracking-wider text-slate-400 mb-3">Coverage Usage</p>
                <div className="flex justify-between text-sm mb-2">
                  <span className="text-slate-500">Claimed: <strong className="text-slate-900">₹{insurance.totalClaimed || 0}</strong></span>
                  <span className="text-slate-500">Total: <strong className="text-slate-900">₹{insurance.coverage}</strong></span>
                </div>
                <div className="h-2 rounded-full bg-slate-200 overflow-hidden mb-2">
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: `${usagePct}%` }}
                    transition={{ duration: 0.6, ease: "easeOut" }}
                    className="h-full rounded-full bg-primary"
                  />
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-xs text-slate-500">Remaining balance</span>
                  <span className="text-base font-bold text-green-700">
                    ₹{insurance.coverage - (insurance.totalClaimed || 0)}
                  </span>
                </div>
              </div>
            </div>
                        <div className="flex gap-3 px-6 py-4 border-t border-slate-100 bg-slate-50/40">
              <button
                onClick={() => setIsEditing(true)}
                className="flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 transition-colors"
              >
                <Pencil className="h-3.5 w-3.5" />
                Edit Insurance Details
              </button>
              <button
                onClick={() => setDeleteOpen(true)}
                className="flex items-center gap-1.5 rounded-lg border border-red-200 bg-red-50 px-4 py-2 text-sm font-medium text-red-600 hover:bg-red-100 transition-colors ml-auto"
              >
                <Trash2 className="h-3.5 w-3.5" />
                Remove Policy
              </button>
            </div>

            {/* Claims History */}
            {claims.length > 0 && (
              <div className="border-t border-slate-100">
                <div className="px-6 py-4 bg-slate-50 flex items-center justify-between">
                  <h3 className="text-sm font-semibold text-slate-800">Claims History</h3>
                  <span className="text-xs font-medium text-slate-500 bg-white border border-slate-200 px-2 py-0.5 rounded-full shadow-sm">
                    {claims.length} {claims.length === 1 ? "claim" : "claims"}
                  </span>
                </div>
                <div className="divide-y divide-slate-100 max-h-[400px] overflow-y-auto">
                  {(showAllClaims ? claims : claims.slice(0, 3)).map((claim) => (
                    <div key={claim.id} className="px-6 py-4 flex items-center justify-between hover:bg-slate-50/50 transition-colors">
                      <div>
                        <p className="text-sm font-medium text-slate-900">Claim ID #{claim.id}</p>
                        <div className="flex gap-2.5 text-xs text-slate-500 mt-1">
                          <span>Policy: <span className="font-mono text-slate-700">{insurance.policyNumber}</span></span>
                          {claim.paymentDate && (
                            <>
                              <span>•</span>
                              <span>{new Date(claim.paymentDate).toLocaleDateString("en-IN", { year: "numeric", month: "short", day: "numeric" })}</span>
                            </>
                          )}
                        </div>
                      </div>
                      <div className="text-right">
                        <p className="text-sm font-bold text-slate-900">₹{claim.amount}</p>
                        <p className="text-[11px] uppercase tracking-wider text-green-600 font-semibold mt-0.5">Settled</p>
                      </div>
                    </div>
                  ))}
                </div>
                {claims.length > 3 && (
                  <div className="px-6 py-3 border-t border-slate-100 bg-white flex justify-center">
                    <button
                      onClick={() => setShowAllClaims(!showAllClaims)}
                      className="text-sm font-medium text-primary hover:text-primary/80 transition-colors"
                    >
                      {showAllClaims ? "Show Less" : `View All History (${claims.length})`}
                    </button>
                  </div>
                )}
              </div>
            )}

            {/* Actions */}
          </motion.div>
        )}
      </div>

        {/* Education Panel Column */}
        <div className="lg:col-span-2 block mt-8 lg:mt-0">
          <div className="sticky top-6 space-y-6">
            <EducationPanel insurance={insurance} />
            <div className="rounded-2xl border border-slate-100 bg-white shadow-sm overflow-hidden p-6 flex justify-center items-center">
              <img 
                src={InsuranceImg} 
                alt="Insurance Coverage Illustration" 
                className="w-full max-w-[280px] h-auto object-contain opacity-90 hover:opacity-100 transition-opacity" 
              />
            </div>
          </div>
        </div>
      </div>

      <ConfirmDialog
        open={deleteOpen}
        onOpenChange={setDeleteOpen}
        title="Remove insurance policy?"
        description="This will delete your insurance record. You'll need to re-submit if you want to use insurance for future billing."
        confirmText="Remove Policy"
        variant="danger"
        onConfirm={handleDelete}
        loading={deleting}
      />
    </AppShell>
  );
};

export default InsuranceDetails;
