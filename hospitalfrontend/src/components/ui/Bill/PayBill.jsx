import { useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { toast } from "sonner";
import { Shield, Loader2, ArrowLeft, CreditCard } from "lucide-react";
import { motion } from "framer-motion";

import razorPay from "../../../services/razorPay";
import patientPayBill from "../../../axios/Bills/patientPayBill";
import patientVerifyPayment from "../../../axios/Bills/patientVerifyPayment.js";
import { razorPayId } from "../../../../config.js";

import { AppShell } from "../../shared/AppShell.jsx";
import { patientNavItems } from "../../shared/navConfigs.js";

export const PayBill = () => {
  const { billId }  = useParams();
  const navigate    = useNavigate();
  const [loading,   setLoading] = useState(false);

  const handlePayment = async () => {
    const sdkLoaded = await razorPay();
    if (!sdkLoaded) {
      toast.error("Razorpay could not be loaded. Check your internet connection.");
      return;
    }

    setLoading(true);
    try {
      const res = await patientPayBill(billId);
      if (res.status !== 200) {
        toast.error("Failed to initialize payment.");
        return;
      }

      const options = {
        key:         razorPayId,
        amount:      res.data.amount * 100,       // paise
        currency:    "INR",
        name:        "CareNexus Hospital",
        description: `Payment for Bill #${billId}`,
        order_id:    res.data.transactionId,
        theme:       { color: "#0F766E" },
        handler: async (response) => {
          try {
            const verifyRes = await patientVerifyPayment({ ...response, billId });
            if (verifyRes.status === 200) {
              toast.success("Payment successful!");
              navigate("/patient/my-bills");
            } else {
              toast.error("Payment verification failed. Contact support.");
            }
          } catch {
            toast.error("Payment verification failed. Contact support.");
          }
        },
        modal: {
          ondismiss: () => {
            toast.info("Payment cancelled.");
          },
        },
      };

      const rz = new window.Razorpay(options);
      rz.open();
    } catch (e) {
      toast.error("Payment initialization failed. Please try again.");
      console.error("Payment failed", e);
    } finally {
      setLoading(false);
    }
  };

  return (
    <AppShell
      navItems={patientNavItems}
      brand="CareNexus"
      breadcrumb={[
        { label: "Patient Portal",    path: "/home/patient"       },
        { label: "Bills & Payments",  path: "/patient/my-bills"   },
        { label: "Pay Online"                                       },
      ]}
    >
      <div className="flex justify-center pt-4">
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.25 }}
          className="w-full max-w-md"
        >
          {/* Back link */}
          <button
            onClick={() => navigate("/patient/my-bills")}
            className="inline-flex items-center gap-1.5 text-sm text-slate-500 hover:text-slate-800 transition-colors mb-6"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to bills
          </button>

          <div className="rounded-2xl border border-slate-100 bg-white shadow-sm overflow-hidden">
            {/* Header */}
            <div className="bg-primary px-6 py-5 text-center">
              <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-white/15 mx-auto mb-3">
                <CreditCard className="h-7 w-7 text-white" strokeWidth={1.75} />
              </div>
              <h1 className="text-lg font-bold text-white">Secure Online Payment</h1>
              <p className="text-sm text-white/70 mt-1">Bill #{billId}</p>
            </div>

            {/* Body */}
            <div className="px-6 py-6 space-y-5">
              <div className="rounded-xl bg-slate-50 border border-slate-100 px-5 py-4">
                <p className="text-sm text-slate-600 leading-relaxed">
                  You are about to securely pay <strong className="text-slate-900">Bill #{billId}</strong> through Razorpay's secure payment gateway. Your payment information is never stored on our servers.
                </p>
              </div>

              <div className="space-y-3">
                <button
                  onClick={handlePayment}
                  disabled={loading}
                  className="w-full flex items-center justify-center gap-2.5 rounded-xl bg-primary px-5 py-3.5 text-sm font-bold text-white hover:bg-primary/90 disabled:opacity-60 transition-all focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2"
                >
                  {loading ? (
                    <>
                      <Loader2 className="h-5 w-5 animate-spin" />
                      Initializing Gateway…
                    </>
                  ) : (
                    <>
                      <CreditCard className="h-5 w-5" />
                      Proceed to Pay
                    </>
                  )}
                </button>

                <button
                  onClick={() => navigate("/patient/my-bills")}
                  disabled={loading}
                  className="w-full rounded-xl border border-slate-200 bg-white px-5 py-3 text-sm font-medium text-slate-600 hover:bg-slate-50 disabled:opacity-50 transition-colors"
                >
                  Cancel & Return
                </button>
              </div>

              {/* Trust badge */}
              <div className="flex items-center justify-center gap-2 text-xs text-slate-400">
                <Shield className="h-3.5 w-3.5" />
                Payments securely processed by Razorpay
              </div>
            </div>
          </div>
        </motion.div>
      </div>
    </AppShell>
  );
};

export default PayBill;