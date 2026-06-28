import { useState, useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Link, useNavigate } from "react-router-dom";
import AnimatedLogo from "../shared/AnimatedLogo";
import { toast } from "sonner";
import { Eye, EyeOff, Stethoscope, Loader2 } from "lucide-react";
import { authLoading, authSuccess, authFail } from "../../slice/authSlice.js";
import { loginAPI } from "../../axios/login.js";
import { setAdmin } from "../../slice/adminSlice.js";
import { motion } from "framer-motion";

export const LoginComponent = () => {
  const dispatch  = useDispatch();
  const navigate  = useNavigate();

  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [showPw,   setShowPw]   = useState(false);
  const [localErr, setLocalErr] = useState("");

  const { isAuthenticated, roles, isLoading } = useSelector((s) => s.auth);
  const authId = useSelector((s) => s.auth.userId);

  // Redirect once authenticated
  useEffect(() => {
    if (!isAuthenticated) return;
    if (roles.includes("ADMIN")) {
      dispatch(setAdmin({ id: authId, username }));
      navigate("/home/admin");
    } else if (roles.includes("DOCTOR")) {
      navigate("/home/doctor");
    } else if (roles.includes("PATIENT")) {
      navigate("/home/patient");
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isAuthenticated]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLocalErr("");

    if (!username.trim() || !password.trim()) {
      setLocalErr("Please fill in both fields.");
      return;
    }

    dispatch(authLoading());
    try {
      const res = await loginAPI(username, password);
      const data = res.data;
      if (data.token) {
        localStorage.setItem("jwt_token", data.token);
        dispatch(authSuccess(data));
      } else {
        dispatch(authFail("Login failed"));
        toast.error("Login failed — check your credentials.");
      }
    } catch (err) {
      const msg = err.response?.data?.message || err.message || "Login failed";
      dispatch(authFail(msg));
      setLocalErr(msg);
      toast.error(msg);
    }
  };

  return (
    <div className="min-h-screen flex">
      {/* Left panel — brand */}
      <div className="hidden lg:flex lg:w-[46%] flex-col justify-between bg-primary p-12 relative overflow-hidden">
        {/* Decorative circles */}
        <div className="absolute -top-24 -right-24 w-80 h-80 rounded-full bg-white/5" />
        <div className="absolute bottom-10 -left-16 w-64 h-64 rounded-full bg-white/5" />
        <div className="absolute top-1/2 right-8 w-40 h-40 rounded-full bg-white/8" />

        <div className="relative z-10">
          <AnimatedLogo className="text-white h-64 w-64 mb-12 flex items-center" />

          <h1 className="text-4xl font-bold text-white leading-tight mb-4">
            Healthcare,<br />reimagined.
          </h1>
          <p className="text-white/70 text-base leading-relaxed max-w-xs">
            Managing appointments, billing, and patient care — all in one place for patients, doctors, and admins.
          </p>
        </div>

        <div className="relative z-10">
          <div className="flex items-center gap-3 p-4 rounded-xl bg-white/10 backdrop-blur-sm border border-white/15">
            <div className="flex -space-x-2">
              {["bg-teal-300", "bg-blue-300", "bg-emerald-300"].map((c, i) => (
                <div key={i} className={`h-8 w-8 rounded-full border-2 border-white/20 ${c}`} />
              ))}
            </div>
            <div>
              <p className="text-sm font-medium text-white">Trusted by clinics</p>
              <p className="text-xs text-white/60">Doctors, patients & admins</p>
            </div>
          </div>
        </div>
      </div>

      {/* Right panel — form */}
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
            <h2 className="text-2xl font-bold text-slate-900 mb-1">Welcome back</h2>
            <p className="text-sm text-slate-500">Sign in to your account to continue</p>
          </div>

          <form onSubmit={handleSubmit} noValidate className="space-y-4">
            <div>
              <label htmlFor="username" className="block text-sm font-medium text-slate-700 mb-1.5">
                Username
              </label>
              <input
                id="username"
                type="text"
                autoComplete="username"
                value={username}
                onChange={(e) => { setUsername(e.target.value); setLocalErr(""); }}
                placeholder="Enter your username"
                aria-required="true"
                className="w-full rounded-lg border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20 transition-all"
              />
            </div>

            <div>
              <label htmlFor="password" className="block text-sm font-medium text-slate-700 mb-1.5">
                Password
              </label>
              <div className="relative">
                <input
                  id="password"
                  type={showPw ? "text" : "password"}
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => { setPassword(e.target.value); setLocalErr(""); }}
                  placeholder="Enter your password"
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
            </div>

            {localErr && (
              <p role="alert" className="text-sm text-red-600 bg-red-50 border border-red-100 rounded-lg px-3 py-2">
                {localErr}
              </p>
            )}

            <button
              type="submit"
              disabled={isLoading}
              className="w-full flex items-center justify-center gap-2 rounded-lg bg-primary px-4 py-2.5 text-sm font-semibold text-white hover:bg-primary/90 focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2 disabled:opacity-60 transition-all mt-2"
            >
              {isLoading && <Loader2 className="h-4 w-4 animate-spin" />}
              {isLoading ? "Signing in…" : "Sign in"}
            </button>
          </form>

          <p className="mt-6 text-center text-sm text-slate-500">
            Don't have an account?{" "}
            <Link
              to="/register"
              className="font-medium text-primary hover:underline"
            >
              Create one
            </Link>
          </p>
        </motion.div>
      </div>
    </div>
  );
};

export default LoginComponent;