import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import Main2 from "../../assets/Main2.png";

export function AnimatedLogo({ className, onClick }) {
  const [phase, setPhase] = useState("ecg");

  useEffect(() => {
    // 1.5s to draw, wait 0.5s, then show logo for 4s, then repeat
    const timer = setTimeout(() => {
      setPhase((prev) => (prev === "ecg" ? "logo" : "ecg"));
    }, phase === "ecg" ? 2200 : 4500);
    
    return () => clearTimeout(timer);
  }, [phase]);

  return (
    <div 
      className={`relative flex items-center justify-center ${className || ""} ${onClick ? "cursor-pointer" : ""}`}
      onClick={onClick}
      role={onClick ? "button" : "img"}
    >
      <AnimatePresence mode="wait">
        {phase === "ecg" ? (
          <motion.div
            key="ecg"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0, scale: 1.1, filter: "blur(2px)" }}
            transition={{ duration: 0.6, ease: "easeOut" }}
            className="absolute inset-0 flex items-center justify-start"
          >
            <svg
              viewBox="0 0 200 100"
              className="max-h-full max-w-full w-[80%] opacity-90"
              preserveAspectRatio="xMinYMid meet"
            >
              <motion.path
                d="M 5 50 L 50 50 L 60 25 L 75 85 L 90 15 L 105 50 L 195 50"
                fill="transparent"
                stroke="currentColor"
                strokeWidth="4"
                strokeLinecap="round"
                strokeLinejoin="round"
                initial={{ pathLength: 0 }}
                animate={{ pathLength: 1 }}
                transition={{ duration: 1.2, ease: "easeInOut", delay: 0.2 }}
              />
            </svg>
          </motion.div>
        ) : (
          <motion.img
            key="logo"
            src={Main2}
            alt="CareNexus Logo"
            initial={{ opacity: 0, scale: 0.8, filter: "blur(4px)" }}
            animate={{ opacity: 1, scale: 1, filter: "blur(0px)" }}
            exit={{ opacity: 0, scale: 0.95, filter: "blur(2px)" }}
            transition={{ duration: 0.6, ease: "easeOut" }}
            className="absolute left-0 max-h-full max-w-full object-contain"
          />
        )}
      </AnimatePresence>
    </div>
  );
}

export default AnimatedLogo;
