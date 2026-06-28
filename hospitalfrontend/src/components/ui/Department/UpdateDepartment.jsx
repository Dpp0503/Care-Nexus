import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { toast } from "sonner";
import { Loader2, ArrowLeft } from "lucide-react";
import { motion } from "framer-motion";

import getDepartmentById from "../../../axios/Department/getDepartment";
import getAllDoctors from "../../../axios/Admin/getAllDoctors";
import updateDepartment from "../../../axios/Department/updateDepartment";

import { AppShell } from "../../shared/AppShell.jsx";
import { adminNavItems } from "../../shared/navConfigs.js";

function inputCls(extra = "") {
  return `w-full rounded-lg border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400
    focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20 transition-all ${extra}`;
}

export const UpdateDepartment = () => {
  const { id } = useParams();
  const navigate = useNavigate();

  const [doctors, setDoctors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [form, setForm] = useState({
    name: "",
    description: "",
    headDoctorId: "",
    doctorIds: [],
  });

  useEffect(() => {
    async function loadData() {
      setLoading(true);
      try {
        const [docsRes, deptRes] = await Promise.all([
          getAllDoctors(),
          getDepartmentById(id)
        ]);
        
        setDoctors(docsRes.data || []);
        
        const data = deptRes.data;
        setForm({
          name: data.name || "",
          description: data.description || "",
          headDoctorId: data.headDoctorId || "",
          doctorIds: data.doctorIds ? data.doctorIds.map((d) => d.id) : [],
        });
      } catch {
        toast.error("Failed to load department data.");
      } finally {
        setLoading(false);
      }
    }
    loadData();
  }, [id]);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleMultiSelect = (e) => {
    const selected = Array.from(e.target.selectedOptions).map((opt) => Number(opt.value));
    setForm({ ...form, doctorIds: selected });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const { name, description, headDoctorId, doctorIds } = form;
      const headId = headDoctorId === "" ? null : Number(headDoctorId);

      const res = await updateDepartment(id, name, description, headId, doctorIds);
      if (res.status === 200) {
        toast.success("Department updated successfully.");
        navigate("/departments");
      } else {
        toast.error(res.data || "Failed to update department.");
      }
    } catch (err) {
      toast.error(err.response?.data || err.message || "Failed to update department.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <AppShell
      navItems={adminNavItems}
      brand="CareNexus"
      breadcrumb={[
        { label: "Admin",       path: "/home/admin" },
        { label: "Departments", path: "/departments" },
        { label: "Edit" },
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
          <h1 className="text-xl font-bold text-slate-900">Update Department</h1>
          <p className="text-sm text-slate-500 mt-0.5">Modify details and staffing for {form.name || "this department"}.</p>
        </div>

        {loading ? (
          <div className="h-[400px] rounded-2xl border border-slate-100 bg-white animate-pulse" />
        ) : (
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
                  className={inputCls("resize-none")}
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1.5">Head of Department</label>
                <select
                  name="headDoctorId"
                  value={form.headDoctorId}
                  onChange={handleChange}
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
                  disabled={saving}
                  className="rounded-lg border border-slate-200 px-5 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50 transition-colors disabled:opacity-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="flex items-center gap-2 rounded-lg bg-primary px-5 py-2.5 text-sm font-semibold text-white hover:bg-primary/90 transition-colors disabled:opacity-60"
                >
                  {saving && <Loader2 className="h-4 w-4 animate-spin" />}
                  {saving ? "Updating…" : "Update Department"}
                </button>
              </div>
            </form>
          </motion.div>
        )}
      </div>
    </AppShell>
  );
};

export default UpdateDepartment;