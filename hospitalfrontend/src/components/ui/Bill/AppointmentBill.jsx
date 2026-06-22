import { useEffect, useState } from "react";
import getBillByAppointment from "../../../axios/Bills/getBillByAppointment";
import patientGetAppointmentById from "../../../axios/Appointment/patientGetAppointmentById";
import patientPayBillInsurance from "../../../axios/Bills/patientPayBillInsurance";
import { useParams, useNavigate } from "react-router-dom";
import "../Profile/PatientDashboard.css";
import PatientNavbar from "../Profile/PatientNavbar.jsx";


export const AppointmentBill = () => {
    const[loading, setLoading] = useState(false)
    const [error, setError] = useState("")
    const [bill, setBill] = useState()
    const [appointment, setAppointment] = useState()
    const {id} = useParams()
    const navigate = useNavigate();

    const fetchAppointment = async(id) => {
        try {
            setLoading(true);
            const res = await patientGetAppointmentById(id);
            if(res.status === 200)
            {
                setAppointment(res.data);
                
            }
            else
            {
                setError(res.message || "Failed to fetch appointment");
            }
        } catch (e) {
            setError(e.message)
        }
        finally {
            setLoading(false);
        }
    }
    const fetchBill = async(id) => {
        try
        {
            setLoading(true);
            fetchAppointment(id);
            const res = await getBillByAppointment(id);
            setBill(res.data)
        }
        catch(err)
        {
            setError(err.response?.data?.message || err.message || "Failed to fetch bill")
        }
        finally
        {
            setLoading(false)
        }
    }

    useEffect(() => {
        fetchBill(id)
    }, [id])

    return (
        <div className="dashboard-container">
            <PatientNavbar active="Appointments" />

            {/* Main Content */}
            <div className="main-content">
                <div className="header">
                    <div>
                        <span style={{color: '#64748B', fontSize: '14px'}}>Patient Portal / Appointments / <b>Bill Details</b></span>
                    </div>
                    <div>
                        <button onClick={() => navigate("/logout")} style={{padding: '8px 16px', border: '1px solid #e2e8f0', borderRadius: '6px', background: 'white', cursor: 'pointer'}}>Logout</button>
                    </div>
                </div>

                <div className="workspace-content" style={{display: 'block', maxWidth: '800px'}}>
                    {error && <div style={{ color: "red", padding: "16px", backgroundColor: "#FEE2E2", borderRadius: "8px", marginBottom: "24px" }}>{error}</div>}
                    {loading && <div className="loading-overlay" style={{height: '100px'}}>Loading Details...</div>}
                    
                    {!loading && !error && bill && appointment && (
                        <div className="form-section">
                            <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px', borderBottom: '1px solid #e2e8f0', paddingBottom: '16px'}}>
                                <div>
                                    <h2 style={{margin: '0 0 4px 0', color: '#0f172a'}}>Medical Invoice</h2>
                                    <span style={{fontSize: '14px', color: '#64748B'}}>Ref: #{bill.id}</span>
                                </div>
                                <span className={`badge ${bill.status.toLowerCase()}`}>
                                    {bill.status.replace(/_/g, " ")}
                                </span>
                            </div>

                            <div className="form-grid" style={{marginBottom: '32px'}}>
                                <div>
                                    <label style={{display: 'block', fontSize: '14px', color: '#64748B', fontWeight: '600', marginBottom: '4px', textTransform: 'uppercase'}}>Appointment Schedule</label>
                                    <div style={{fontSize: '18px', color: '#0f172a', fontWeight: '500'}}>{appointment.appointmentDate}</div>
                                    <div style={{fontSize: '14px', color: '#0F766E'}}>{appointment.hourSlot >= 12 ? (appointment.hourSlot % 12 || 12) + ':00 PM' : appointment.hourSlot + ':00 AM'}</div>
                                </div>
                                
                                <div>
                                    <label style={{display: 'block', fontSize: '14px', color: '#64748B', fontWeight: '600', marginBottom: '4px', textTransform: 'uppercase'}}>Billed Amount</label>
                                    <div style={{fontSize: '24px', color: '#0f172a', fontWeight: '700'}}>₹{bill.amount}</div>
                                </div>

                                <div className="form-group full-width" style={{marginTop: '16px'}}>
                                    <label style={{display: 'block', fontSize: '14px', color: '#64748B', fontWeight: '600', marginBottom: '4px', textTransform: 'uppercase'}}>Payment ID / Reference</label>
                                    <div style={{fontSize: '16px', color: '#0f172a', backgroundColor: '#F8FAFC', padding: '16px', borderRadius: '8px', border: '1px solid #e2e8f0', fontFamily: 'monospace'}}>
                                        {bill.paymentId || (bill.status === 'PAYMENT_INSURANCE' ? 'Covered by Insurance' : 'Pending Payment')}
                                    </div>
                                </div>
                                
                                {bill.transactionId && (
                                    <div className="form-group full-width" style={{marginTop: '8px'}}>
                                        <label style={{display: 'block', fontSize: '14px', color: '#64748B', fontWeight: '600', marginBottom: '4px', textTransform: 'uppercase'}}>Transaction ID</label>
                                        <div style={{fontSize: '14px', color: '#64748B', fontFamily: 'monospace'}}>
                                            {bill.transactionId}
                                        </div>
                                    </div>
                                )}
                            </div>

                            <div style={{display: 'flex', gap: '16px', borderTop: '1px solid #e2e8f0', paddingTop: '24px'}}>
                                <button className="btn-action-secondary" onClick={() => navigate("/patient/appointments")} style={{padding: '12px 24px'}}>Back to Appointments</button>
                                
                                {(bill.status === "PENDING" || bill.status === "OVERDUE") && (
                                    <>
                                        <button 
                                            onClick={async () => {
                                                try {
                                                    const res = await patientPayBillInsurance(bill.id);
                                                    if(res.status === 200){
                                                        alert("Paid successfully using Insurance!");
                                                        fetchBill(id);
                                                    }
                                                } catch (err) {
                                                    alert(err.response?.data?.message || "Failed to pay with insurance.");
                                                }
                                            }}
                                            className="btn-action-secondary"
                                            style={{padding: '12px 24px', flex: 1, textAlign: 'center', borderColor: '#0284C7', color: '#0284C7'}}
                                        >
                                            Use Insurance
                                        </button>
                                        <button 
                                            onClick={() => navigate(`/patient/pay-bill/${bill.id}`)}
                                            className="btn-submit"
                                            style={{padding: '12px 24px', margin: 0, minWidth: '150px'}}
                                        >
                                            Pay Online
                                        </button>
                                    </>
                                )}
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </div>
    )
}

export default AppointmentBill;