import { useState } from "react";
import { useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import { toast } from "sonner";
import { Loader2, ArrowLeft } from "lucide-react";
import { motion } from "framer-motion";

import api from "../../../services/api";
import { AppShell } from "../../shared/AppShell.jsx";
import { adminNavItems } from "../../shared/navConfigs.js";

function inputCls(extra = "") {
  return `w-full rounded-lg border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400
    focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20 transition-all ${extra}`;
}

export const AdminUpdateProfile = () => {
  const admin = useSelector((s) => s.admin);
  const navigate = useNavigate();

  const [loadingUser, setLoadingUser] = useState(false);
  const [loadingPass, setLoadingPass] = useState(false);

  const [username, setUsername] = useState(admin.username || "");
  const [passwordData, setPasswordData] = useState({
    oldPassword: "",
    newPassword: "",
    confirmPassword: "",
  });

  const handleUpdateUsername = async (e) => {
    e.preventDefault();
    if (!username.trim()) return;
    setLoadingUser(true);
    try {
      const res = await api.post("/user/update-profile", {
        username: username.trim(),
        isActive: true,
      });
      if (res.status === 200) {
        toast.success("Username updated. Please log in again.");
        setTimeout(() => navigate("/logout"), 1500);
      }
    } catch (err) {
      toast.error(err.response?.data || err.message || "Failed to update profile.");
    } finally {
      setLoadingUser(false);
    }
  };

  const handleUpdatePassword = async (e) => {
    e.preventDefault();
    if (passwordData.newPassword !== passwordData.confirmPassword) {
      toast.error("New password and confirm password do not match.");
      return;
    }
    setLoadingPass(true);
    try {
      const res = await api.post("/user/update-password", {
        oldPassword: passwordData.oldPassword,
        newPassword: passwordData.newPassword,
      });
      if (res.status === 200) {
        toast.success("Password updated successfully.");
        setPasswordData({ oldPassword: "", newPassword: "", confirmPassword: "" });
      }
    } catch (err) {
      toast.error(err.response?.data || err.message || "Failed to update password.");
    } finally {
      setLoadingPass(false);
    }
  };

  return (
    <AppShell
      navItems={adminNavItems}
      brand="CareNexus"
      breadcrumb={[
        { label: "Admin",       path: "/home/admin" },
        { label: "My Profile"                       },
      ]}
    >
      <div className="max-w-3xl space-y-6">
        <button
          onClick={() => navigate("/home/admin")}
          className="inline-flex items-center gap-1.5 text-sm text-slate-500 hover:text-slate-800 transition-colors"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to dashboard
        </button>

        <div>
          <h1 className="text-xl font-bold text-slate-900">Admin Profile Settings</h1>
          <p className="text-sm text-slate-500 mt-0.5">Manage your account credentials and security.</p>
        </div>

        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.25 }}
          className="space-y-6"
        >
          {/* Username Update */}
          <div className="rounded-2xl border border-slate-100 bg-white shadow-sm overflow-hidden">
            <div className="px-6 py-4 border-b border-slate-100">
              <h2 className="text-sm font-semibold text-slate-900">Account Details</h2>
            </div>
            <form onSubmit={handleUpdateUsername} className="px-6 py-5 space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1.5">Username</label>
                <input
                  type="text"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  required
                  className={inputCls("max-w-md")}
                />
              </div>
              <button
                type="submit"
                disabled={loadingUser}
                className="flex items-center gap-2 rounded-lg bg-primary px-5 py-2.5 text-sm font-semibold text-white hover:bg-primary/90 disabled:opacity-60 transition-colors"
              >
                {loadingUser && <Loader2 className="h-4 w-4 animate-spin" />}
                {loadingUser ? "Updating…" : "Update Username"}
              </button>
            </form>
          </div>

          {/* Password Update */}
          <div className="rounded-2xl border border-slate-100 bg-white shadow-sm overflow-hidden">
            <div className="px-6 py-4 border-b border-slate-100">
              <h2 className="text-sm font-semibold text-slate-900">Security</h2>
            </div>
            <form onSubmit={handleUpdatePassword} className="px-6 py-5 space-y-4 max-w-md">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1.5">Current Password</label>
                <input
                  type="password"
                  value={passwordData.oldPassword}
                  onChange={(e) => setPasswordData({ ...passwordData, oldPassword: e.target.value })}
                  required
                  className={inputCls()}
                />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1.5">New Password</label>
                  <input
                    type="password"
                    value={passwordData.newPassword}
                    onChange={(e) => setPasswordData({ ...passwordData, newPassword: e.target.value })}
                    required
                    className={inputCls()}
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1.5">Confirm New Password</label>
                  <input
                    type="password"
                    value={passwordData.confirmPassword}
                    onChange={(e) => setPasswordData({ ...passwordData, confirmPassword: e.target.value })}
                    required
                    className={inputCls()}
                  />
                </div>
              </div>
              <div className="pt-2">
                <button
                  type="submit"
                  disabled={loadingPass}
                  className="flex items-center gap-2 rounded-lg bg-teal-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-teal-700 disabled:opacity-60 transition-colors"
                >
                  {loadingPass && <Loader2 className="h-4 w-4 animate-spin" />}
                  {loadingPass ? "Updating…" : "Update Password"}
                </button>
              </div>
            </form>
          </div>
        </motion.div>
      </div>
    </AppShell>
  );
};

export default AdminUpdateProfile;
