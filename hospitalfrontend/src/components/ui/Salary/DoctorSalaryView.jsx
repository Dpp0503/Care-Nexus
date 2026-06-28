import { useState, useEffect } from "react";
import { Banknote, Calendar, Receipt } from "lucide-react";
import { motion } from "framer-motion";

import getDoctorSalary from "../../../axios/Salary/getDoctorSalary";
import { AppShell } from "../../shared/AppShell.jsx";
import { doctorNavItems } from "../../shared/navConfigs.js";
import { StatusBadge } from "../../shared/StatusBadge.jsx";
import { EmptyState, ErrorState } from "../../shared/EmptyState.jsx";
import { TableSkeleton } from "../../shared/Skeletons.jsx";

const DoctorSalaryView = () => {
  const [salary, setSalary] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchSalary = async () => {
    setLoading(true);
    setError("");
    try {
      const res = await getDoctorSalary();
      setSalary(res);
    } catch (err) {
      const msg = err.response?.data?.message || err.response?.data || err.message || "";
      if (typeof msg === 'string' && msg.includes("No salary found")) {
        setSalary(null);
      } else {
        setError(msg || "Failed to load salary details.");
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { 
    // eslint-disable-next-line react-hooks/set-state-in-effect
    fetchSalary(); 
  }, []);

  return (
    <AppShell
      navItems={doctorNavItems}
      brand="CareNexus"
      breadcrumb={[
        { label: "Doctor Portal", path: "/home/doctor" },
        { label: "My Salary" },
      ]}
    >
      <div className="space-y-6">
        <div>
          <h1 className="text-xl font-bold text-slate-900">Salary Contract</h1>
          <p className="text-sm text-slate-500 mt-0.5">View your current compensation and billing cycles.</p>
        </div>

        {loading ? (
          <TableSkeleton rows={3} cols={2} />
        ) : error ? (
          <ErrorState message={error} onRetry={fetchSalary} />
        ) : !salary ? (
          <EmptyState
            type="generic"
            title="No Salary Record"
            message="Your salary has not been configured yet. Please contact the administrator."
          />
        ) : (
          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.25 }}
            className="max-w-2xl rounded-2xl border border-slate-100 bg-white shadow-sm overflow-hidden"
          >
            <div className="px-6 py-4 border-b border-slate-100 bg-slate-50/50">
              <h2 className="text-sm font-semibold text-slate-900">Current Contract</h2>
            </div>
            
            <div className="p-6 space-y-6">
              <div className="flex items-center justify-between pb-6 border-b border-slate-100">
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-full bg-teal-50">
                    <Banknote className="h-5 w-5 text-teal-600" />
                  </div>
                  <div>
                    <p className="text-sm font-medium text-slate-500">Contract Amount</p>
                    <p className="text-2xl font-bold text-slate-900">₹{salary.salary}</p>
                  </div>
                </div>
                <div className="text-right">
                  <p className="text-sm font-medium text-slate-500 mb-1">Status</p>
                  <StatusBadge status={salary.status} />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 pb-6 border-b border-slate-100">
                <div className="flex items-start gap-3">
                  <Calendar className="h-5 w-5 text-slate-400 mt-0.5" />
                  <div>
                    <p className="text-sm font-medium text-slate-500">Billing Cycle</p>
                    <p className="font-semibold text-slate-900 mt-0.5">{salary.startDate} to {salary.endDate}</p>
                  </div>
                </div>
                
                {salary.transactionId && (
                  <div className="flex items-start gap-3">
                    <Receipt className="h-5 w-5 text-slate-400 mt-0.5" />
                    <div>
                      <p className="text-sm font-medium text-slate-500">Transaction Reference</p>
                      <p className="font-mono text-xs font-semibold text-slate-700 bg-slate-100 px-2 py-1 rounded mt-1 inline-block">
                        {salary.transactionId}
                      </p>
                    </div>
                  </div>
                )}
              </div>
              
              <div className="rounded-xl bg-blue-50/50 border border-blue-100 p-4">
                <p className="text-sm text-blue-800">
                  <span className="font-semibold">Note:</span> If you have any discrepancies regarding your payout or billing cycle dates, please contact the hospital administration.
                </p>
              </div>
            </div>
          </motion.div>
        )}
      </div>
    </AppShell>
  );
};

export default DoctorSalaryView;
