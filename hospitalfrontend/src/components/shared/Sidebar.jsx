import { useEffect } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { cn } from "../../lib/utils";
import { X } from "lucide-react";
import { motion } from "framer-motion";
import { AnimatedLogo } from "./AnimatedLogo";

/**
 * Sidebar — shared layout component for Patient, Doctor, Admin portals
 *
 * @param {Array}    navItems    - [{ label, path, icon: LucideIcon }]
 * @param {string}   brand       - Brand name shown in header (e.g. "CareNexus")
 * @param {string}   role        - "patient" | "doctor" | "admin" — used for subtle styling
 * @param {boolean}  open        - Mobile: is drawer open?
 * @param {Function} onClose     - Mobile: close callback
 * @param {React.ReactNode} footer - Optional footer element (e.g. Delete Account button)
 */
export function Sidebar({ navItems = [], brand = "CareNexus", role, open, onClose, footer }) {
  const navigate  = useNavigate();
  const location  = useLocation();

  // Close on route change (mobile)
  useEffect(() => {
    if (open) onClose?.();
  }, [location.pathname]);

  // Trap escape key
  useEffect(() => {
    if (!open) return;
    const handler = (e) => { if (e.key === "Escape") onClose?.(); };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [open, onClose]);

  return (
    <>
      {/* Overlay — mobile only */}
      <div
        className={cn("cn-sidebar-overlay", open && "open")}
        onClick={onClose}
        aria-hidden="true"
      />

      {/* Sidebar panel */}
      <aside
        className={cn("cn-sidebar", open && "open")}
        aria-label="Navigation sidebar"
      >
        {/* Brand header */}
        <div className="flex items-center justify-between px-5 py-5 border-b border-white/10">
          <AnimatedLogo 
            className="h-20 w-48 md:h-24 md:w-56 mx-auto flex items-center" 
            onClick={() => {
              if (role === "admin") navigate("/home/admin");
              else if (role === "doctor") navigate("/home/doctor");
              else navigate("/home/patient");
            }}
          />
          {/* Mobile close button */}
          <button
            className="md:hidden flex items-center justify-center w-7 h-7 rounded-lg text-white/70 hover:text-white hover:bg-white/10 transition-colors"
            onClick={onClose}
            aria-label="Close navigation"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Nav links */}
        <nav className="flex-1 py-4 overflow-y-auto" role="navigation">
          <ul className="space-y-0.5 px-3" role="list">
            {navItems.map(({ label, path, icon: Icon }) => {
              const isActive = location.pathname === path;
              return (
                <li key={path} role="listitem">
                  <button
                    onClick={() => navigate(path)}
                    aria-current={isActive ? "page" : undefined}
                    className={cn(
                      "flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-all duration-150",
                      isActive
                        ? "bg-white/15 text-white shadow-sm"
                        : "text-white/70 hover:bg-white/8 hover:text-white"
                    )}
                  >
                    {Icon && (
                      <Icon
                        className={cn(
                          "h-4 w-4 flex-shrink-0 transition-colors",
                          isActive ? "text-white" : "text-white/60"
                        )}
                        strokeWidth={isActive ? 2.5 : 2}
                      />
                    )}
                    {label}
                  </button>
                </li>
              );
            })}
          </ul>
        </nav>

        {/* Footer slot */}
        {footer && (
          <div className="mt-auto border-t border-white/10 px-3 py-4">
            {footer}
          </div>
        )}
      </aside>
    </>
  );
}

export default Sidebar;
