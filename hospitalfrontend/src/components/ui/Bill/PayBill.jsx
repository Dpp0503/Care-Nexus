import { useEffect, useState } from "react";
import razorPay from "../../../services/razorPay";
import patientPayBill from "../../../axios/Bills/patientPayBill";
import { useNavigate, useParams } from "react-router-dom";
import { razorPayId } from "../../../../config.js";
import patientVerifyPayment from "../../../axios/Bills/patientVerifyPayment.js";
import "../Profile/PatientDashboard.css";
import PatientNavbar from "../Profile/PatientNavbar.jsx";


export const PayBill = () => {
    const {billId} = useParams();
    const navigate = useNavigate();
    const [loading, setLoading] = useState(false);

    const handlePayment = async () => {
        const loadScript = await razorPay();
        if (!loadScript) {
            alert("Razorpay SDK failed to load. Are you online?");
            return;
        }
        try
        {
          setLoading(true)
          const res = await patientPayBill(billId); 
          if(res.status === 200)
          {
            const options = {
                key : razorPayId,
                amount : res.data.amount * 100, // Razorpay UI expects paise
                currency : "INR",
                name : "CareNexus Hospital",
                description : "Payment for hospital bill",
                order_id: res.data.transactionId,
                image : "",
                theme: {
                    color: "#0F766E"
                },
                handler : async function(response){
                    try {
                        const verificationPayload = {
                            ...response,
                            billId: billId
                        };
                        const res1 = await patientVerifyPayment(verificationPayload);
                        if(res1.status === 200)
                        {
                            alert("Payment Successful");
                            navigate("/patient/my-bills");
                        }else
                        {
                            alert("Payment Verification Failed");
                        }
                    } catch (error) {
                        alert("Payment Verification Failed")
                    }
                }
            };
            const paymentObject = new window.Razorpay(options);
            paymentObject.open();
          }    
        }catch(e)
        {
            console.log("Payment failed", e);
        }
        finally{
            setLoading(false);
        }
    }

    return (
        <div className="dashboard-container">
            <PatientNavbar active="Bills & Payments" />

            {/* Main Content */}
            <div className="main-content">
                <div className="header">
                    <div>
                        <span style={{color: '#64748B', fontSize: '14px'}}>Patient Portal / Bills & Payments / <b>Pay Online</b></span>
                    </div>
                    <div>
                        <button onClick={() => navigate("/logout")} style={{padding: '8px 16px', border: '1px solid #e2e8f0', borderRadius: '6px', background: 'white', cursor: 'pointer'}}>Logout</button>
                    </div>
                </div>

                <div className="workspace-content" style={{display: 'flex', justifyContent: 'center', paddingTop: '40px'}}>
                    <div className="form-section" style={{width: '100%', maxWidth: '500px', textAlign: 'center'}}>
                        <div style={{width: '64px', height: '64px', backgroundColor: '#F0FDFA', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 24px'}}>
                            <svg width="32" height="32" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                                <path d="M17 9V7C17 5.89543 16.1046 5 15 5H5C3.89543 5 3 5.89543 3 7V17C3 18.1046 3.89543 19 5 19H15C16.1046 19 17 18.1046 17 17V15" stroke="#0F766E" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                                <path d="M17 15H20C21.1046 15 22 14.1046 22 13V11C22 9.89543 21.1046 9 20 9H17" stroke="#0F766E" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                                <circle cx="16" cy="12" r="1" fill="#0F766E"/>
                            </svg>
                        </div>
                        <h2 style={{fontSize: '24px', color: '#0f172a', marginBottom: '8px', borderBottom: 'none'}}>Secure Online Payment</h2>
                        <p style={{color: '#64748B', marginBottom: '32px'}}>You are about to securely pay Bill #{billId} via Razorpay.</p>
                        
                        <div style={{display: 'flex', flexDirection: 'column', gap: '16px', marginTop: '16px'}}>
                            <button 
                                onClick={handlePayment} 
                                disabled={loading}
                                className="btn-submit"
                                style={{width: '100%', fontSize: '18px', padding: '16px', marginTop: 0}}
                            >
                                {loading ? "Initializing Secure Gateway..." : "Proceed to Pay"}
                            </button>
                            <button 
                                onClick={() => navigate("/patient/my-bills")} 
                                className="btn-action-secondary"
                                style={{width: '100%', padding: '16px', border: '1px solid #cbd5e1', color: '#64748B'}}
                            >
                                Cancel & Return
                            </button>
                        </div>
                        <div style={{marginTop: '24px', fontSize: '12px', color: '#94a3b8', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px'}}>
                            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                                <path d="M12 22C12 22 20 18 20 12V5L12 2L4 5V12C4 18 12 22 12 22Z" stroke="#94a3b8" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                                <path d="M9 12L11 14L15 10" stroke="#94a3b8" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                            </svg>
                            Payments are securely processed by Razorpay.
                        </div>
                    </div>
                </div>
            </div>
        </div>
    )
}

export default PayBill;