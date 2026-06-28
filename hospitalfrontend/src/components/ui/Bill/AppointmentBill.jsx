import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { toast } from "sonner";
import { Receipt, Calendar, Clock, ArrowLeft, ShieldCheck, CreditCard, Loader2 } from "lucide-react";
import { motion } from "framer-motion";

import getBillByAppointment from "../../../axios/Bills/getBillByAppointment";
import patientGetAppointmentById from "../../../axios/Appointment/patientGetAppointmentById";
import patientPayBillInsurance from "../../../axios/Bills/patientPayBillInsurance";

import { AppShell } from "../../shared/AppShell";
import { patientNavItems } from "../../shared/navConfigs";
import { StatusBadge } from "../../shared/StatusBadge";
import { PageSkeleton } from "../../shared/Skeletons";

export const AppointmentBill = () => {
  const [loading, setLoading] = useState(true);
  const [bill, setBill] = useState(null);
  const [appointment, setAppointment] = useState(null);
  const { id } = useParams();
  const navigate = useNavigate();

  const fetchDetails = async () => {
    try {
      setLoading(true);
      const appRes = await patientGetAppointmentById(id);
      if (appRes.status === 200) {
        setAppointment(appRes.data);
      }

      const billRes = await getBillByAppointment(id);
      if (billRes.status === 200 || billRes.data) {
        setBill(billRes.data);
      }
    } catch (err) {
      toast.error(err.response?.data?.message || err.message || "Failed to fetch details");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDetails();
  }, [id]);

  const handleInsurancePayment = async () => {
    try {
      const res = await patientPayBillInsurance(bill.id);
      if (res.status === 200) {
        toast.success("Paid successfully using Insurance!");
        fetchDetails();
      }
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to pay with insurance.");
    }
  };

  if (loading) return <PageSkeleton />;
  if (!bill || !appointment) return (
    <AppShell role="patient" title="Bill Details" navItems={patientNavItems}>
       <div className="flex flex-col items-center justify-center py-20 text-slate-500">
         <Receipt className="h-12 w-12 mb-4 opacity-50" />
         <p>No bill found for this appointment.</p>
         <button onClick={() => navigate(-1)} className="mt-4 text-teal-600 hover:underline">Go Back</button>
       </div>
    </AppShell>
  );

  return (
    <AppShell
      role="patient"
      title="Bill Details"
      navItems={patientNavItems}
    >
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        className="max-w-3xl mx-auto space-y-6"
      >
        <div className="flex items-center space-x-4">
          <button
            onClick={() => navigate(-1)}
            className="p-2 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-full transition-colors"
          >
            <ArrowLeft className="h-5 w-5" />
          </button>
          <div className="flex-1">
            <h1 className="text-2xl font-bold text-slate-900">Medical Invoice</h1>
            <p className="text-slate-500">Ref: #{bill.id}</p>
          </div>
          <StatusBadge status={bill.status} />
        </div>

        <div className="bg-white border border-slate-200 rounded-xl shadow-sm overflow-hidden">
          <div className="p-6 md:p-8 space-y-8">
            <div className="flex justify-between items-start">
              <div>
                <h3 className="text-sm font-semibold text-slate-400 uppercase tracking-wider mb-2">Billed Amount</h3>
                <div className="text-4xl font-bold text-slate-900">₹{bill.amount}</div>
              </div>
              <div className="text-right">
                 <h3 className="text-sm font-semibold text-slate-400 uppercase tracking-wider mb-2">Appointment</h3>
                 <div className="text-slate-900 font-medium flex items-center justify-end gap-1"><Calendar className="w-4 h-4 text-slate-400"/> {appointment.appointmentDate}</div>
                 <div className="text-teal-600 text-sm flex items-center justify-end gap-1 mt-1"><Clock className="w-4 h-4 opacity-70"/> {appointment.hourSlot >= 12 ? (appointment.hourSlot % 12 || 12) + ':00 PM' : appointment.hourSlot + ':00 AM'}</div>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-6 border-t border-slate-100">
               <div className="bg-slate-50 p-4 rounded-lg border border-slate-100">
                  <label className="text-xs font-semibold text-slate-500 uppercase tracking-wide">Payment ID / Reference</label>
                  <div className="mt-1 font-mono text-sm text-slate-800 break-all">
                     {bill.paymentId || (bill.status === 'PAYMENT_INSURANCE' ? 'Covered by Insurance' : 'Pending Payment')}
                  </div>
               </div>
               {bill.transactionId && (
                 <div className="bg-slate-50 p-4 rounded-lg border border-slate-100">
                    <label className="text-xs font-semibold text-slate-500 uppercase tracking-wide">Transaction ID</label>
                    <div className="mt-1 font-mono text-sm text-slate-800 break-all">
                       {bill.transactionId}
                    </div>
                 </div>
               )}
            </div>
          </div>

          <div className="bg-slate-50 px-6 py-4 border-t border-slate-200 flex flex-col sm:flex-row justify-end gap-3">
             <button
                onClick={() => navigate("/patient/appointments")}
                className="px-6 py-2 bg-white border border-slate-300 text-slate-700 font-medium rounded-lg hover:bg-slate-50 transition-colors text-center"
             >
                Back to Appointments
             </button>
             
             {(bill.status === "PENDING" || bill.status === "OVERDUE") && (
                <>
                  <button
                    onClick={handleInsurancePayment}
                    className="flex items-center justify-center gap-2 px-6 py-2 bg-white border-2 border-teal-600 text-teal-700 hover:bg-teal-50 font-medium rounded-lg transition-colors"
                  >
                    <ShieldCheck className="h-4 w-4" />
                    Use Insurance
                  </button>
                  <button
                    onClick={() => navigate(`/patient/pay-bill/${bill.id}`)}
                    className="flex items-center justify-center gap-2 px-6 py-2 bg-teal-600 hover:bg-teal-700 text-white font-medium rounded-lg transition-colors shadow-sm"
                  >
                    <CreditCard className="h-4 w-4" />
                    Pay Online
                  </button>
                </>
             )}
          </div>
        </div>
      </motion.div>
    </AppShell>
  );
};

export default AppointmentBill;