import { useState, useEffect } from "react";
import { toast } from "sonner";
import { Loader2, UserCog, Send, ShieldAlert, CheckCircle2, Circle, Clock, Info, Calendar, ShieldCheck, Activity, Users, ChevronDown, ChevronUp } from "lucide-react";
import { motion } from "framer-motion";

import submitRoleRequest from "../../../axios/User/submitRoleRequest";
import getMyRoleRequests from "../../../axios/User/getMyRoleRequests";
import { AppShell } from "../../shared/AppShell.jsx";
import { patientNavItems } from "../../shared/navConfigs.js";
import { StatusBadge } from "../../shared/StatusBadge.jsx"; 
import { DataTable } from "../../shared/DataTable.jsx";
import { EmptyState } from "../../shared/EmptyState.jsx";

export const RoleRequestForm = () => {
  const [requestedRole, setRequestedRole] = useState("DOCTOR");
  const [message,       setMessage]       = useState("");
  const [isLoading,     setIsLoading]     = useState(false);
  const [myRequests,    setMyRequests]    = useState([]);
  const [loadingReqs,   setLoadingReqs]   = useState(true);
  const [isViewingAll,  setIsViewingAll]  = useState(false);

  const visibleRequests = isViewingAll ? myRequests : myRequests.slice(0, 3);

  const fetchMyRequests = async () => {
    setLoadingReqs(true);
    try {
      const res = await getMyRoleRequests();
      if (res.status === 200) setMyRequests(res.data || []);
    } catch {
      // silent — user might have no requests
    } finally {
      setLoadingReqs(false);
    }
  };

  const pendingRequest = myRequests.find((req) => req.status === "PENDING");
  const hasPendingRequest = !!pendingRequest;

  useEffect(() => { 
    // eslint-disable-next-line react-hooks/set-state-in-effect
    fetchMyRequests(); 
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (hasPendingRequest) {
      toast.error("You already have a pending role request.");
      return;
    }
    if (!message.trim()) {
      toast.error("Please provide a reason for your request.");
      return;
    }
    setIsLoading(true);
    try {
      const res = await submitRoleRequest({ requestedRole, message });
      if (res.status === 200) {
        toast.success("Role request submitted. An admin will review it shortly.");
        setMessage("");
        fetchMyRequests();
      } else {
        toast.error("Failed to submit request.");
      }
    } catch (err) {
      toast.error(err.response?.data || err.message || "Failed to submit request.");
    } finally {
      setIsLoading(false);
    }
  };

  const reqColumns = [
    {
      key: "id",
      header: "ID",
      render: (val) => <span className="font-semibold text-slate-900">#{val}</span>,
    },
    {
      key: "requestedRole",
      header: "Role",
      render: (val) => (
        <span className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-700">
          <UserCog className="h-3.5 w-3.5 text-slate-400" strokeWidth={1.75} />
          {val}
        </span>
      ),
    },
    {
      key: "createdAt",
      header: "Submitted",
      render: (val) => (
        <span className="text-slate-600 text-sm">
          {val ? new Date(val).toLocaleDateString("en-IN", { year: "numeric", month: "short", day: "numeric" }) : "—"}
        </span>
      ),
    },
    {
      key: "status",
      header: "Status",
      sortable: true,
      render: (val) => <StatusBadge status={val} type="role_request" />,
    },
  ];

  return (
    <AppShell
      navItems={patientNavItems}
      brand="CareNexus"
      breadcrumb={[
        { label: "Patient Portal", path: "/home/patient" },
        { label: "Request Role" },
      ]}
    >
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start w-full max-w-6xl">
        <div className="lg:col-span-2 space-y-6">
          <div>
            <h1 className="text-xl font-bold text-slate-900">Request a System Role</h1>
            <p className="text-sm text-slate-500 mt-0.5">
              If you're a medical professional, request an account upgrade here. An admin will review and approve it.
            </p>
          </div>

          {/* Form */}
          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.25 }}
            className="rounded-2xl border border-slate-100 bg-white shadow-sm overflow-hidden"
          >
            <div className="px-6 py-5 border-b border-slate-100">
              <h2 className="text-sm font-semibold text-slate-900">New Request</h2>
            </div>
            <form onSubmit={handleSubmit} className="px-6 py-5 space-y-4">
              {hasPendingRequest && (
                <div className="rounded-lg bg-amber-50 p-3 text-sm text-amber-800 border border-amber-200">
                  You already have a pending role request. Please wait for an admin to review it.
                </div>
              )}
              <div>
                <label htmlFor="role" className="block text-sm font-medium text-slate-700 mb-1.5">
                  Requested Role
                </label>
                <select
                  id="role"
                  value={requestedRole}
                  onChange={(e) => setRequestedRole(e.target.value)}
                  required
                  disabled={hasPendingRequest}
                  className="w-full rounded-lg border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20 transition-all disabled:bg-slate-50 disabled:text-slate-500"
                >
                  <option value="DOCTOR">Doctor</option>
                  <option value="PATIENT">Patient</option>
                </select>
              </div>

              <div>
                <label htmlFor="reason" className="block text-sm font-medium text-slate-700 mb-1.5">
                  Reason / Supporting Details
                </label>
                <textarea
                  id="reason"
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  rows={4}
                  required
                  disabled={hasPendingRequest}
                  placeholder="Explain why you need this role. Include any relevant credentials (e.g. license number, specialization)."
                  className="w-full resize-none rounded-lg border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20 transition-all disabled:bg-slate-50 disabled:text-slate-500"
                />
              </div>

              <div className="flex justify-end pt-2 border-t border-slate-100">
                <button
                  type="submit"
                  disabled={isLoading || hasPendingRequest}
                  className="flex items-center gap-2 rounded-lg bg-primary px-5 py-2.5 text-sm font-semibold text-white hover:bg-primary/90 disabled:opacity-60 transition-colors"
                >
                  {isLoading ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" />
                      Submitting…
                    </>
                  ) : (
                    <>
                      <Send className="h-4 w-4" />
                      Submit Request
                    </>
                  )}
                </button>
              </div>
            </form>
          </motion.div>

          {/* Previous requests */}
          <div>
            <h2 className="text-base font-semibold text-slate-800 mb-3">My Previous Requests</h2>
            {loadingReqs ? (
              <div className="h-24 rounded-xl border border-slate-100 bg-white animate-pulse" />
            ) : myRequests.length === 0 ? (
              <EmptyState
                type="generic"
                title="No requests yet"
                message="You haven't submitted any role requests."
              />
            ) : (
              <div className="space-y-4">
                <DataTable columns={reqColumns} data={visibleRequests} />
                {myRequests.length > 3 && (
                  <button
                    onClick={() => setIsViewingAll(!isViewingAll)}
                    className="w-full py-2.5 rounded-xl border border-slate-200 bg-slate-50 text-sm font-medium text-slate-600 hover:bg-slate-100 hover:text-slate-900 transition-colors flex items-center justify-center gap-1.5"
                  >
                    {isViewingAll ? (
                      <>
                        <ChevronUp className="h-4 w-4" /> View Less
                      </>
                    ) : (
                      <>
                        <ChevronDown className="h-4 w-4" /> View All ({myRequests.length})
                      </>
                    )}
                  </button>
                )}
              </div>
            )}
          </div>
        </div>

        {/* Right Side Panel */}
        <div className="lg:col-span-1 block mt-8 lg:mt-0 lg:sticky lg:top-6 space-y-6">
          
          {/* Active Request Status (Only show if pending) */}
          {hasPendingRequest && (
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              className="rounded-2xl border border-amber-200 bg-gradient-to-b from-amber-50 to-orange-50 shadow-sm p-5"
            >
              <div className="flex items-center gap-2 mb-4">
                <div className="h-8 w-8 rounded-full bg-amber-100 text-amber-600 flex items-center justify-center">
                  <Activity className="h-4 w-4" />
                </div>
                <h3 className="text-sm font-bold text-amber-900">Role Change Request</h3>
              </div>
              
              <div className="bg-white/60 rounded-xl p-4 border border-amber-100 space-y-4">
                <div className="flex justify-between items-center text-sm">
                  <span className="text-amber-800 font-medium">Status</span>
                  <span className="px-2 py-0.5 rounded-full bg-amber-100 text-amber-700 text-xs font-bold uppercase">Pending Review</span>
                </div>
                <div className="flex justify-between items-center text-sm">
                  <span className="text-amber-800 font-medium">Submitted</span>
                  <span className="text-amber-900 font-semibold">
                    {pendingRequest.createdAt ? new Date(pendingRequest.createdAt).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" }) : "Today"}
                  </span>
                </div>
              </div>

              <div className="mt-5 space-y-4">
                <p className="text-xs font-bold text-amber-900/60 uppercase tracking-wider mb-2">Application Progress</p>
                
                <div className="flex flex-col relative ml-2">
                  <div className="flex items-center gap-3 relative z-10 bg-transparent py-1">
                    <CheckCircle2 className="h-4 w-4 text-emerald-500 bg-amber-50" />
                    <span className="text-sm font-semibold text-slate-800">Submitted</span>
                  </div>
                  <div className="absolute left-2 top-4 w-px h-6 bg-amber-200 -ml-[0.5px]" />
                  
                  <div className="flex items-center gap-3 relative z-10 bg-transparent py-1 mt-2">
                    <Circle className="h-4 w-4 text-amber-500 fill-amber-100 bg-amber-50" />
                    <span className="text-sm font-bold text-amber-900">Verification</span>
                  </div>
                  <div className="absolute left-2 top-11 w-px h-6 bg-amber-200 -ml-[0.5px]" />
                  
                  <div className="flex items-center gap-3 relative z-10 bg-transparent py-1 mt-2">
                    <Circle className="h-4 w-4 text-amber-300 bg-amber-50" />
                    <span className="text-sm font-medium text-slate-400">Admin Review</span>
                  </div>
                  <div className="absolute left-2 top-16 w-px h-6 bg-amber-200 -ml-[0.5px]" />
                  
                  <div className="flex items-center gap-3 relative z-10 bg-transparent py-1 mt-2">
                    <Circle className="h-4 w-4 text-amber-300 bg-amber-50" />
                    <span className="text-sm font-medium text-slate-400">Approved</span>
                  </div>
                </div>
              </div>
            </motion.div>
          )}

          {/* Role Change Impact */}
          <div className="rounded-2xl border border-slate-200 bg-white shadow-sm overflow-hidden">
            <div className="p-4 border-b border-slate-100 bg-slate-50/50">
              <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                <ShieldAlert className="h-4 w-4 text-indigo-500" /> Role Change Impact
              </h3>
            </div>
            <div className="p-5">
              <p className="text-sm text-slate-600 mb-4">Changing roles may affect your overall account privileges and functionality:</p>
              <ul className="space-y-3">
                <li className="flex items-start gap-2.5 text-sm text-slate-700">
                  <div className="mt-0.5 h-1.5 w-1.5 rounded-full bg-indigo-500 flex-shrink-0" />
                  <span className="font-medium text-slate-800">Dashboard Access:</span> Portal interfaces will change according to your role.
                </li>
                <li className="flex items-start gap-2.5 text-sm text-slate-700">
                  <div className="mt-0.5 h-1.5 w-1.5 rounded-full bg-indigo-500 flex-shrink-0" />
                  <span className="font-medium text-slate-800">Permissions:</span> Medical or administrative features will be unlocked.
                </li>
                <li className="flex items-start gap-2.5 text-sm text-slate-700">
                  <div className="mt-0.5 h-1.5 w-1.5 rounded-full bg-indigo-500 flex-shrink-0" />
                  <span className="font-medium text-slate-800">Available Features:</span> You may gain or lose access to specific menus.
                </li>
                <li className="flex items-start gap-2.5 text-sm text-slate-700">
                  <div className="mt-0.5 h-1.5 w-1.5 rounded-full bg-indigo-500 flex-shrink-0" />
                  <span className="font-medium text-slate-800">Patient Records Access:</span> Doctors gain strict access to patient data under compliance.
                </li>
              </ul>
            </div>
          </div>

          {/* FAQs */}
          <div className="rounded-2xl border border-blue-100 bg-blue-50/30 p-5">
            <div className="flex items-center gap-2 mb-4">
              <Info className="h-4 w-4 text-blue-600" />
              <h3 className="text-sm font-bold text-blue-900">Frequently Asked Questions</h3>
            </div>
            
            <div className="space-y-4">
              <div>
                <h4 className="text-sm font-semibold text-slate-900 mb-1 flex items-center gap-1.5">
                  <Clock className="h-3.5 w-3.5 text-slate-400" /> How long does approval take?
                </h4>
                <p className="text-sm text-slate-600 pl-5">Typically 2–5 business days.</p>
              </div>
              
              <div>
                <h4 className="text-sm font-semibold text-slate-900 mb-1 flex items-center gap-1.5">
                  <ShieldCheck className="h-3.5 w-3.5 text-slate-400" /> Will my account be disabled?
                </h4>
                <p className="text-sm text-slate-600 pl-5">No. Current access remains active until the request is reviewed.</p>
              </div>
            </div>
          </div>

        </div>
      </div>
    </AppShell>
  );
};

export default RoleRequestForm;
