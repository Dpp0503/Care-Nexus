import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useSelector } from "react-redux";
import { toast } from "sonner";
import {
  Users, Stethoscope, ShieldCheck, AlertCircle,
  UserCog, ChevronRight, Building2, BadgeDollarSign
} from "lucide-react";
import { motion } from "framer-motion";

import adminGetAllPatients from "../../../axios/Admin/getAllPatients.js";
import adminGetAllDoctors from "../../../axios/Admin/getAllDoctors.js";
import { getPendingRoleRequests } from "../../../axios/Admin/RoleRequest/getPendingRoleRequests.js";
import adminGetAllInsurances from "../../../axios/Insurance/getAllInsurances.js";

import { AppShell } from "../../shared/AppShell.jsx";
import { adminNavItems } from "../../shared/navConfigs.js";
import { StatsCard } from "../../shared/StatsCard.jsx";
import { PageSkeleton } from "../../shared/Skeletons.jsx";
import { StatusBadge } from "../../shared/StatusBadge.jsx";
import { DataTable } from "../../shared/DataTable.jsx";
import { EmptyState } from "../../shared/EmptyState.jsx";

export const AdminHomeComponent = () => {
  const navigate = useNavigate();
  const admin    = useSelector((s) => s.admin);

  const [isLoading, setIsLoading]     = useState(true);
  const [patients,  setPatients]      = useState([]);
  const [doctors,   setDoctors]       = useState([]);
  const [roleReqs,  setRoleReqs]      = useState([]);
  const [insurances,setInsurances]    = useState([]);

  useEffect(() => {
    async function init() {
      try {
        setIsLoading(true);
        const [pRes, dRes, rRes, iRes] = await Promise.allSettled([
          adminGetAllPatients(),
          adminGetAllDoctors(),
          getPendingRoleRequests(),
          adminGetAllInsurances(),
        ]);

        if (pRes.status === "fulfilled") setPatients(pRes.value.data || []);
        if (dRes.status === "fulfilled") setDoctors(dRes.value.data || []);
        if (rRes.status === "fulfilled") setRoleReqs(rRes.value.data || []);
        if (iRes.status === "fulfilled") setInsurances(iRes.value.data || []);
      } catch {
        toast.error("Failed to load dashboard data.");
      } finally {
        setIsLoading(false);
      }
    }
    init();
  }, []);

  const pendingInsurances = insurances.filter((i) => i.status === "PENDING");
  const pendingRoleReqs   = roleReqs.filter((r) => r.status === "PENDING");

  const pendingInsuranceColumns = [
    {
      key: "patientId",
      header: "Patient ID",
      render: (val) => <span className="font-medium">#{val}</span>,
    },
    { key: "provider", header: "Provider" },
    {
      key: "coverage",
      header: "Coverage",
      render: (val) => `₹${val}`,
    },
    {
      key: "status",
      header: "Status",
      render: (val) => <StatusBadge status={val} type="insurance" />,
    },
    {
      key: "id",
      header: "Actions",
      render: (_val) => (
        <button
          onClick={() => navigate("/admin/insurance-requests")}
          className="text-xs font-medium text-primary hover:underline"
        >
          Review
        </button>
      ),
    },
  ];

  const pendingRoleColumns = [
    {
      key: "username",
      header: "Username",
      render: (val) => <span className="font-medium text-slate-900">{val}</span>,
    },
    { key: "requestedRole", header: "Role Requested" },
    {
      key: "status",
      header: "Status",
      render: (val) => <StatusBadge status={val} type="role_request" />,
    },
    {
      key: "id",
      header: "Actions",
      render: (_val) => (
        <button
          onClick={() => navigate("/admin/role-requests")}
          className="text-xs font-medium text-primary hover:underline"
        >
          Review
        </button>
      ),
    },
  ];

  return (
    <AppShell
      navItems={adminNavItems}
      brand="CareNexus"
      breadcrumb={[{ label: "Admin" }, { label: "Command Center" }]}
    >
      {isLoading ? (
        <PageSkeleton cards={4} tableRows={3} tableCols={4} />
      ) : (
        <div className="space-y-7">

          {/* Welcome */}
          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3 }}
          >
            <h1 className="text-2xl font-bold text-slate-900">
              {admin?.username ? `Hello, ${admin.username}` : "Admin Dashboard"}
            </h1>
            <p className="text-sm text-slate-500 mt-0.5">Hospital command center — all key metrics in one place.</p>
          </motion.div>

          {/* Attention banners */}
          {(pendingInsurances.length > 0 || pendingRoleReqs.length > 0) && (
            <div className="space-y-3">
              {pendingInsurances.length > 0 && (
                <div className="flex items-center justify-between rounded-xl border border-amber-200 bg-amber-50 px-5 py-3 gap-4">
                  <div className="flex items-center gap-3">
                    <AlertCircle className="h-5 w-5 text-amber-600 flex-shrink-0" strokeWidth={1.75} />
                    <p className="text-sm font-medium text-amber-800">
                      {pendingInsurances.length} insurance {pendingInsurances.length === 1 ? "claim" : "claims"} awaiting verification
                    </p>
                  </div>
                  <button
                    onClick={() => navigate("/admin/insurance-requests")}
                    className="text-sm font-semibold text-amber-700 hover:underline flex-shrink-0"
                  >
                    Review →
                  </button>
                </div>
              )}
              {pendingRoleReqs.length > 0 && (
                <div className="flex items-center justify-between rounded-xl border border-blue-200 bg-blue-50 px-5 py-3 gap-4">
                  <div className="flex items-center gap-3">
                    <AlertCircle className="h-5 w-5 text-blue-600 flex-shrink-0" strokeWidth={1.75} />
                    <p className="text-sm font-medium text-blue-800">
                      {pendingRoleReqs.length} role {pendingRoleReqs.length === 1 ? "request" : "requests"} need approval
                    </p>
                  </div>
                  <button
                    onClick={() => navigate("/admin/role-requests")}
                    className="text-sm font-semibold text-blue-700 hover:underline flex-shrink-0"
                  >
                    Review →
                  </button>
                </div>
              )}
            </div>
          )}

          {/* KPI Stats */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <StatsCard
              title="Total Patients"
              value={patients.length}
              sub="Registered patients"
              icon={Users}
              color="teal"
              onClick={() => navigate("/admin/patient-list")}
            />
            <StatsCard
              title="Total Doctors"
              value={doctors.length}
              sub="Active physicians"
              icon={Stethoscope}
              color="blue"
              onClick={() => navigate("/admin/doctor-list")}
            />
            <StatsCard
              title="Pending Insurance"
              value={pendingInsurances.length}
              sub="Awaiting verification"
              icon={ShieldCheck}
              color={pendingInsurances.length > 0 ? "orange" : "green"}
              urgent={pendingInsurances.length > 0}
              onClick={() => navigate("/admin/insurance-requests")}
            />
            <StatsCard
              title="Role Requests"
              value={pendingRoleReqs.length}
              sub="Need approval"
              icon={UserCog}
              color={pendingRoleReqs.length > 0 ? "orange" : "green"}
              urgent={pendingRoleReqs.length > 0}
              onClick={() => navigate("/admin/role-requests")}
            />
          </div>

          {/* Quick nav */}
          <div>
            <h2 className="text-base font-semibold text-slate-800 mb-3">Quick Access</h2>
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
              {[
                { label: "Patients",      path: "/admin/patient-list",       icon: Users,           sub: `${patients.length} total`       },
                { label: "Doctors",       path: "/admin/doctor-list",        icon: Stethoscope,     sub: `${doctors.length} total`        },
                { label: "Departments",   path: "/departments",              icon: Building2,       sub: "Browse & manage"                 },
                { label: "Role Requests", path: "/admin/role-requests",      icon: UserCog,         sub: "Approve / reject"               },
                { label: "Insurances",   path: "/admin/insurance-requests", icon: ShieldCheck,    sub: "Verify claims"                   },
                { label: "Salaries",     path: "/admin/salaries",           icon: BadgeDollarSign, sub: "Manage payroll"                  },
              ].map(({ label, path, icon: Icon, sub }) => (
                <button
                  key={path}
                  onClick={() => navigate(path)}
                  className="group flex items-center gap-3 rounded-xl border border-slate-100 bg-white px-4 py-3.5 text-left shadow-sm hover:shadow-md hover:-translate-y-0.5 transition-all duration-200"
                >
                  <div className="flex h-9 w-9 flex-shrink-0 items-center justify-center rounded-xl bg-primary/8 group-hover:bg-primary/14 transition-colors">
                    <Icon className="h-4.5 w-4.5 text-primary" strokeWidth={1.75} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-slate-800">{label}</p>
                    <p className="text-xs text-slate-400 mt-0.5 truncate">{sub}</p>
                  </div>
                  <ChevronRight className="h-4 w-4 text-slate-300 group-hover:text-slate-500 flex-shrink-0" />
                </button>
              ))}
            </div>
          </div>

          {/* Pending insurance table */}
          {pendingInsurances.length > 0 && (
            <div>
              <div className="flex items-center justify-between mb-3">
                <h2 className="text-base font-semibold text-slate-800">Pending Insurance Claims</h2>
                <button
                  onClick={() => navigate("/admin/insurance-requests")}
                  className="text-sm text-primary hover:underline font-medium"
                >
                  View all
                </button>
              </div>
              <DataTable columns={pendingInsuranceColumns} data={pendingInsurances.slice(0, 5)} />
            </div>
          )}

          {/* Pending role requests table */}
          {pendingRoleReqs.length > 0 && (
            <div>
              <div className="flex items-center justify-between mb-3">
                <h2 className="text-base font-semibold text-slate-800">Pending Role Requests</h2>
                <button
                  onClick={() => navigate("/admin/role-requests")}
                  className="text-sm text-primary hover:underline font-medium"
                >
                  View all
                </button>
              </div>
              <DataTable columns={pendingRoleColumns} data={pendingRoleReqs.slice(0, 5)} />
            </div>
          )}
        </div>
      )}
    </AppShell>
  );
};

export default AdminHomeComponent;