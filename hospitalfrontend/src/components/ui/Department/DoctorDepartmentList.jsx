import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Stethoscope, UserCircle, ChevronDown, ChevronUp, Users } from "lucide-react";
import { motion } from "framer-motion";

import getAllDoctorDepartmentsView from "../../../axios/Department/getAllDoctorDepartmentsView";
import { AppShell } from "../../shared/AppShell.jsx";
import { doctorNavItems } from "../../shared/navConfigs.js";
import { EmptyState, ErrorState } from "../../shared/EmptyState.jsx";

const DoctorDepartmentList = () => {
  const [departments, setDepartments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [expandedId, setExpandedId] = useState(null);

  const fetchDepartments = async () => {
    setLoading(true);
    setError("");
    try {
      const res = await getAllDoctorDepartmentsView();
      setDepartments(res || []);
    } catch (err) {
      setError(err.response?.data?.message || err.message || "Failed to fetch departments.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { 
    // eslint-disable-next-line react-hooks/set-state-in-effect
    fetchDepartments(); 
  }, []);

  return (
    <AppShell
      navItems={doctorNavItems}
      brand="CareNexus"
      breadcrumb={[
        { label: "Doctor Portal", path: "/home/doctor" },
        { label: "Departments" },
      ]}
    >
      <div className="space-y-5">
        <div>
          <h1 className="text-xl font-bold text-slate-900">Hospital Departments</h1>
          <p className="text-sm text-slate-500 mt-0.5">View all clinical departments and their medical staff</p>
        </div>

        {loading && (
          <div className="space-y-4">
            {[1, 2].map((i) => (
              <div key={i} className="h-48 rounded-xl border border-slate-100 bg-white animate-pulse" />
            ))}
          </div>
        )}
        
        {!loading && error && <ErrorState message={error} onRetry={fetchDepartments} />}
        
        {!loading && !error && departments.length === 0 && (
          <EmptyState type="generic" title="No Departments Found" message="There are currently no departments configured." />
        )}

        {!loading && !error && departments.map((dept, index) => {
          const isExpanded = expandedId === dept.id;
          return (
          <motion.div
            key={dept.id}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.05 }}
            className="rounded-2xl border border-slate-100 bg-white shadow-sm overflow-hidden"
          >
            {/* Dept Header (Summary) */}
            <div 
              className="p-6 bg-white hover:bg-slate-50 transition-colors cursor-pointer flex flex-col sm:flex-row sm:items-center justify-between gap-4"
              onClick={() => setExpandedId(isExpanded ? null : dept.id)}
            >
              <div>
                <h2 className="text-lg font-bold text-slate-900">{dept.name}</h2>
                <div className="flex items-center gap-4 mt-2 text-sm text-slate-500 font-medium">
                  <span className="flex items-center gap-1.5">
                    <Users className="h-4 w-4" /> {dept.doctors?.length || 0} Staff Members
                  </span>
                </div>
              </div>
              
              <div className="flex items-center gap-6">
                {dept.headDoctorName && (
                  <div className="text-left sm:text-right mt-2 sm:mt-0">
                    <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-0.5">Head of Department</p>
                    <p className="text-sm font-bold text-slate-800">Dr. {dept.headDoctorName}</p>
                  </div>
                )}
                <div className="flex h-8 w-8 items-center justify-center rounded-full bg-slate-100 text-slate-500 shrink-0">
                  {isExpanded ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
                </div>
              </div>
            </div>

            {/* Detailed Content */}
            {isExpanded && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: "auto" }}
                exit={{ opacity: 0, height: 0 }}
                className="border-t border-slate-100 bg-slate-50/50"
              >
                <div className="p-6 border-b border-slate-100/60">
                  <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Department Overview</h3>
                  <p className="text-sm text-slate-700 leading-relaxed max-w-4xl">{dept.description}</p>
                </div>

                <div className="p-6">
                  <h3 className="text-sm font-semibold text-slate-800 mb-4 flex items-center gap-2">
                    <Stethoscope className="h-4 w-4 text-slate-400" />
                    Assigned Medical Staff
                  </h3>
                  
                  {dept.doctors && dept.doctors.length > 0 ? (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                      {dept.doctors.map((doctor) => (
                        <div key={doctor.id} className="flex items-start gap-3 rounded-xl border border-slate-200 bg-white p-3 hover:border-primary/20 hover:shadow-sm transition-all">
                          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-slate-100">
                            <UserCircle className="h-6 w-6 text-slate-400" strokeWidth={1.5} />
                          </div>
                          <div>
                            <p className="text-sm font-semibold text-slate-900">Dr. {doctor.name}</p>
                            <p className="text-xs font-medium text-primary mt-0.5">{doctor.specialization}</p>
                            <p className="text-xs text-slate-500 mt-0.5">{doctor.qualification}</p>
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="rounded-xl border border-dashed border-slate-200 bg-white p-6 text-center">
                      <p className="text-sm text-slate-500 italic">No doctors assigned to this department yet.</p>
                    </div>
                  )}
                </div>
              </motion.div>
            )}
          </motion.div>
          );
        })}
      </div>
    </AppShell>
  );
};

export default DoctorDepartmentList;
