import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "sonner";
import { Loader2, ArrowLeft } from "lucide-react";
import { motion } from "framer-motion";

import getAllDoctors from "../../../axios/Admin/getAllDoctors.js";
import addDepartment from "../../../axios/Department/addDepartment.js";

import { AppShell } from "../../shared/AppShell.jsx";
import { adminNavItems } from "../../shared/navConfigs.js";

function inputCls(extra = "") {
  return `w-full rounded-lg border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400
    focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20 transition-all ${extra}`;
}

export const AddDepartment = () => {
  const navigate = useNavigate();

  const [doctors, setDoctors] = useState([]);
  const [loading, setLoading] = useState(false);
  const [fetchingDocs, setFetchingDocs] = useState(true);

  const [form, setForm] = useState({
    name: "",
    description: "",
    headDoctorId: "",
    doctorIds: [],
  });

  useEffect(() => {
    async function fetchDocs() {
      try {
        const res = await getAllDoctors();
        setDoctors(res.data || []);
      } catch {
        toast.error("Failed to load doctors list.");
      } finally {
        setFetchingDocs(false);
      }
    }
    fetchDocs();
  }, []);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleMultiSelect = (e) => {
    const selected = Array.from(e.target.selectedOptions).map((opt) => Number(opt.value));
    setForm({ ...form, doctorIds: selected });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const { name, description, headDoctorId, doctorIds } = form;
      const headId = headDoctorId === "" ? null : Number(headDoctorId);

      const res = await addDepartment(name, description, headId, doctorIds);
      if (res.status === 200) {
        toast.success("Department created successfully.");
        navigate("/departments");
      } else {
        toast.error(res.data || "Failed to add department.");
      }
    } catch (err) {
      toast.error(err.response?.data || err.message || "Failed to add department.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <AppShell
      navItems={adminNavItems}
      brand="CareNexus"
      breadcrumb={[
        { label: "Admin",       path: "/home/admin" },
        { label: "Departments", path: "/departments" },
        { label: "Add" },
      ]}
    >
      <div className="max-w-2xl space-y-6">
        <button
          onClick={() => navigate("/departments")}
          className="inline-flex items-center gap-1.5 text-sm text-slate-500 hover:text-slate-800 transition-colors"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to departments
        </button>

        <div>
          <h1 className="text-xl font-bold text-slate-900">Create Department</h1>
          <p className="text-sm text-slate-500 mt-0.5">Define a new clinical division and assign staff.</p>
        </div>

        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.25 }}
          className="rounded-2xl border border-slate-100 bg-white shadow-sm overflow-hidden"
        >
          <div className="px-6 py-4 border-b border-slate-100">
            <h2 className="text-sm font-semibold text-slate-900">Department Details</h2>
          </div>

          <form onSubmit={handleSubmit} className="px-6 py-5 space-y-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1.5">Department Name</label>
              <input
                name="name"
                type="text"
                value={form.name}
                onChange={handleChange}
                required
                placeholder="e.g. Cardiology"
                className={inputCls()}
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1.5">Description</label>
              <textarea
                name="description"
                value={form.description}
                onChange={handleChange}
                required
                rows={3}
                placeholder="Briefly describe the department's focus..."
                className={inputCls("resize-none")}
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1.5">Head of Department</label>
              <select
                name="headDoctorId"
                value={form.headDoctorId}
                onChange={handleChange}
                disabled={fetchingDocs}
                className={inputCls()}
              >
                <option value="">No Head Doctor</option>
                {doctors.map((d) => (
                  <option key={d.id} value={d.id}>Dr. {d.name} ({d.specialization})</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1.5">Assign Doctors</label>
              <select
                name="doctorIds"
                multiple
                value={form.doctorIds.map(String)}
                onChange={handleMultiSelect}
                disabled={fetchingDocs}
                className={inputCls("h-32")}
              >
                {doctors.map((d) => (
                  <option key={d.id} value={d.id}>Dr. {d.name}</option>
                ))}
              </select>
              <p className="text-xs text-slate-500 mt-1.5">Hold Ctrl (Windows) or Cmd (Mac) to select multiple.</p>
            </div>

            <div className="pt-4 border-t border-slate-100 flex items-center justify-end gap-3">
              <button
                type="button"
                onClick={() => navigate("/departments")}
                disabled={loading}
                className="rounded-lg border border-slate-200 px-5 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50 transition-colors disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={loading || fetchingDocs}
                className="flex items-center gap-2 rounded-lg bg-primary px-5 py-2.5 text-sm font-semibold text-white hover:bg-primary/90 transition-colors disabled:opacity-60"
              >
                {loading && <Loader2 className="h-4 w-4 animate-spin" />}
                {loading ? "Creating…" : "Create Department"}
              </button>
            </div>
          </form>
        </motion.div>
      </div>
    </AppShell>
  );
};

export default AddDepartment;