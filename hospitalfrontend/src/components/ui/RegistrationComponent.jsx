import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import AnimatedLogo from "../shared/AnimatedLogo";
import { toast } from "sonner";
import { Eye, EyeOff, Stethoscope, Loader2, Check, X } from "lucide-react";
import { registerAPI } from "../../axios/register.js";
import { motion } from "framer-motion";

function PasswordRule({ met, label }) {
  return (
    <li className={`flex items-center gap-1.5 text-xs transition-colors ${met ? "text-green-600" : "text-slate-400"}`}>
      {met
        ? <Check className="h-3 w-3 flex-shrink-0" />
        : <X className="h-3 w-3 flex-shrink-0 text-slate-300" />}
      {label}
    </li>
  );
}

export const RegistrationComponent = () => {
  const navigate = useNavigate();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [showPw,   setShowPw]   = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error,    setError]    = useState("");

  // Password rules
  const rules = [
    { met: password.length >= 9 && password.length <= 15, label: "9–15 characters" },
    { met: /[A-Z]/.test(password),                        label: "At least one uppercase letter" },
    { met: /[a-z]/.test(password),                        label: "At least one lowercase letter" },
    { met: /[0-9]/.test(password),                        label: "At least one number" },
  ];
  const pwValid = rules.every((r) => r.met);
  const userValid = username.length > 5;
  const canSubmit = pwValid && userValid;

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!canSubmit) return;

    setError("");
    setIsLoading(true);
    try {
      const res = await registerAPI(username, password, ["PATIENT"]);
      if (res.data?.userId != null) {
        toast.success("Account created! Please sign in.");
        navigate("/login");
      } else {
        setError("Registration failed. Username may already be taken.");
        toast.error("Registration failed.");
      }
    } catch (err) {
      const msg = err.response?.data?.message || err.message || "Registration failed";
      setError(msg);
      toast.error(msg);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex">
      {/* Left brand panel */}
      <div className="hidden lg:flex lg:w-[46%] flex-col justify-between bg-primary p-12 relative overflow-hidden">
        <div className="absolute -top-24 -right-24 w-80 h-80 rounded-full bg-white/5" />
        <div className="absolute bottom-10 -left-16 w-64 h-64 rounded-full bg-white/5" />

        <div className="relative z-10">
          <AnimatedLogo className="text-white h-64 w-64 mb-12 flex items-center" />
          <h1 className="text-4xl font-bold text-white leading-tight mb-4">
            Start your<br />health journey.
          </h1>
          <p className="text-white/70 text-base leading-relaxed max-w-xs">
            Create a patient account to book appointments, track prescriptions, and manage your healthcare in one place.
          </p>
        </div>

        <div className="relative z-10 space-y-3">
          {["Book appointments online", "View prescriptions anytime", "Manage your bills easily"].map((f) => (
            <div key={f} className="flex items-center gap-3 text-sm text-white/80">
              <div className="flex h-5 w-5 items-center justify-center rounded-full bg-white/20">
                <Check className="h-3 w-3 text-white" />
              </div>
              {f}
            </div>
          ))}
        </div>
      </div>

      {/* Right form panel */}
      <div className="flex flex-1 items-center justify-center px-6 py-12 bg-background">
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3 }}
          className="w-full max-w-sm"
        >
          {/* Mobile logo */}
          <AnimatedLogo className="text-primary lg:hidden h-32 w-48 mb-8 flex items-center" />

          <div className="mb-8">
            <h2 className="text-2xl font-bold text-slate-900 mb-1">Create account</h2>
            <p className="text-sm text-slate-500">New patient accounts are created here</p>
          </div>

          <form onSubmit={handleSubmit} noValidate className="space-y-4">
            <div>
              <label htmlFor="reg-username" className="block text-sm font-medium text-slate-700 mb-1.5">
                Username
              </label>
              <input
                id="reg-username"
                type="text"
                autoComplete="username"
                value={username}
                onChange={(e) => { setUsername(e.target.value); setError(""); }}
                placeholder="Choose a username (6+ chars)"
                aria-required="true"
                aria-describedby={!userValid && username.length > 0 ? "user-error" : undefined}
                className="w-full rounded-lg border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20 transition-all"
              />
              {!userValid && username.length > 0 && (
                <p id="user-error" className="mt-1.5 text-xs text-red-500">
                  Username must be at least 6 characters.
                </p>
              )}
            </div>

            <div>
              <label htmlFor="reg-password" className="block text-sm font-medium text-slate-700 mb-1.5">
                Password
              </label>
              <div className="relative">
                <input
                  id="reg-password"
                  type={showPw ? "text" : "password"}
                  autoComplete="new-password"
                  value={password}
                  onChange={(e) => { setPassword(e.target.value); setError(""); }}
                  placeholder="Create a strong password"
                  aria-required="true"
                  className="w-full rounded-lg border border-slate-200 bg-white px-3.5 py-2.5 pr-10 text-sm text-slate-900 placeholder:text-slate-400 focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20 transition-all"
                />
                <button
                  type="button"
                  onClick={() => setShowPw((v) => !v)}
                  aria-label={showPw ? "Hide password" : "Show password"}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 transition-colors"
                >
                  {showPw ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>

              {/* Password rules */}
              {password.length > 0 && (
                <ul className="mt-2.5 space-y-1 pl-0.5">
                  {rules.map((r) => (
                    <PasswordRule key={r.label} met={r.met} label={r.label} />
                  ))}
                </ul>
              )}
            </div>

            {error && (
              <p role="alert" className="text-sm text-red-600 bg-red-50 border border-red-100 rounded-lg px-3 py-2">
                {error}
              </p>
            )}

            <button
              type="submit"
              disabled={!canSubmit || isLoading}
              className="w-full flex items-center justify-center gap-2 rounded-lg bg-primary px-4 py-2.5 text-sm font-semibold text-white hover:bg-primary/90 focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed transition-all mt-2"
            >
              {isLoading && <Loader2 className="h-4 w-4 animate-spin" />}
              {isLoading ? "Creating account…" : "Create account"}
            </button>
          </form>

          <p className="mt-6 text-center text-sm text-slate-500">
            Already have an account?{" "}
            <Link to="/login" className="font-medium text-primary hover:underline">
              Sign in
            </Link>
          </p>
        </motion.div>
      </div>
    </div>
  );
};

export default RegistrationComponent;