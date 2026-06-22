import { useState, useEffect } from "react";
import { useNavigate, useParams, useLocation } from "react-router-dom";
import doctorUpdateAppointment from "../../../axios/Appointment/doctorUpdateAppointment";
import "../Prescription/DoctorWorkspace.css";
import DoctorNavbar from "../Doctor/DoctorNavbar.jsx";


export const DoctorUpdateAppointment = () => {
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");
    const navigate = useNavigate();
    const { id } = useParams();
    const location = useLocation();
    
    // We expect the appointment data to be passed via router state from the dashboard
    const appointment = location.state?.appointment;

    const [form, setForm] = useState({
        status: "",
        isCashPayment: false,
        amount: ""
    });

    const allStatuses = ["Scheduled", "Pending_Payment", "Completed", "Cancelled"];
    const availableStatuses = allStatuses.filter(s => s !== appointment?.status);

    useEffect(() => {
        if (!appointment) {
            setError("Appointment data not found. Please navigate from the dashboard.");
        }
    }, [appointment]);
    
    const onChange = (e) => {
        setForm({...form, [e.target.name]: e.target.value});
    }

    const onCheckboxChange = (e) => {
        setForm({...form, [e.target.name]: e.target.checked});
    }

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            setLoading(true);
            const payload = { ...form };
            if (payload.amount !== "" && !isNaN(payload.amount)) {
                payload.amount = parseFloat(payload.amount);
            } else {
                delete payload.amount;
            }
            const res = await doctorUpdateAppointment(payload, id);
            // Since our backend returns ResponseEntity.ok("string"), axios might parse it differently depending on interceptors
            if(res && !res.message?.includes("failed")) {
                navigate(`/doctor/appointments`);
            } else {
                setError(res.message || "Failed to update status");
            }
        } catch (error) {
            if (error.response && error.response.data) {
                setError(error.response.data.message || error.response.data);
            } else {
                setError(error.message);
            }
        } finally {
            setLoading(false);
        }
    }

    if (!appointment) {
        return (
            <div className="workspace-container">
                <div className="workspace-main" style={{justifyContent: 'center', alignItems: 'center'}}>
                    <div className="empty-state" style={{maxWidth: '500px'}}>
                        <h3 style={{color: '#ef4444'}}>{error || "Appointment data not found"}</h3>
                        <button className="btn-action-primary" onClick={() => navigate("/doctor/appointments")} style={{marginTop: '16px'}}>Go Back to Schedule</button>
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div className="workspace-container">
            <DoctorNavbar active="Appointments" />

            <div className="workspace-main" style={{overflowY: 'auto'}}>
                <div className="workspace-header">
                    <div className="workspace-header-info">
                        <h1>Doctor Portal</h1>
                        <p>Appointments / Update Status</p>
                    </div>
                    <div>
                        <button onClick={() => navigate("/logout")} style={{padding: '8px 16px', border: '1px solid #e2e8f0', borderRadius: '6px', background: 'white', cursor: 'pointer'}}>Logout</button>
                    </div>
                </div>

                <div className="workspace-content" style={{display: 'block', maxWidth: '800px'}}>
                    <div className="workspace-table-section" style={{marginTop: 0}}>
                        <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px', borderBottom: '1px solid #e2e8f0', paddingBottom: '16px'}}>
                            <div>
                                <h2 style={{margin: '0 0 4px 0', color: '#0f172a'}}>Clinical Workflow State</h2>
                                <span style={{fontSize: '14px', color: '#64748B'}}>Ref: #{id}</span>
                            </div>
                            <span className={`badge ${appointment.status.toLowerCase()}`}>
                                CURRENT: {appointment.status.replace(/_/g, " ")}
                            </span>
                        </div>

                        {error && <div style={{ color: "red", padding: "16px", backgroundColor: "#FEE2E2", borderRadius: "8px", marginBottom: "24px" }}>{error}</div>}

                        <div className="form-grid" style={{marginBottom: '32px'}}>
                            <div>
                                <label style={{display: 'block', fontSize: '14px', color: '#64748B', fontWeight: '600', marginBottom: '4px', textTransform: 'uppercase'}}>Appointment Schedule</label>
                                <div style={{fontSize: '18px', color: '#0f172a', fontWeight: '500'}}>{appointment.appointmentDate}</div>
                                <div style={{fontSize: '14px', color: '#0F766E'}}>{appointment.hourSlot >= 12 ? (appointment.hourSlot % 12 || 12) + ':00 PM' : appointment.hourSlot + ':00 AM'}</div>
                            </div>
                            
                            <div className="form-group full-width" style={{marginTop: '16px'}}>
                                <label style={{display: 'block', fontSize: '14px', color: '#64748B', fontWeight: '600', marginBottom: '4px', textTransform: 'uppercase'}}>Reason for Visit</label>
                                <div style={{fontSize: '16px', color: '#0f172a', backgroundColor: '#F8FAFC', padding: '16px', borderRadius: '8px', border: '1px solid #e2e8f0'}}>{appointment.reason}</div>
                            </div>
                        </div>

                        <form onSubmit={handleSubmit} className="form-section" style={{marginBottom: 0, padding: 0, border: 'none', boxShadow: 'none'}}>
                            <div className="form-group" style={{marginBottom: '20px'}}>
                                <label style={{display: 'block', fontSize: '14px', color: '#64748B', fontWeight: '600', marginBottom: '8px', textTransform: 'uppercase'}}>New Status</label>
                                <select 
                                    name="status" 
                                    value={form.status} 
                                    onChange={onChange} 
                                    required 
                                    className="form-input"
                                    style={{width: '100%', padding: '12px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '15px'}}
                                >
                                    <option value="" disabled>Select new status...</option>
                                    {availableStatuses.map(s => (
                                        <option key={s} value={s}>{s.replace("_", " ")}</option>
                                    ))}
                                </select>
                            </div>

                            {(form.status === "Completed" || form.status === "Pending_Payment") && (
                                <div className="form-group" style={{marginBottom: '20px'}}>
                                    <label style={{display: 'block', fontSize: '14px', color: '#64748B', fontWeight: '600', marginBottom: '8px', textTransform: 'uppercase'}}>Custom Bill Amount (₹)</label>
                                    <input 
                                        type="number" 
                                        name="amount" 
                                        value={form.amount} 
                                        onChange={onChange} 
                                        placeholder="Leave empty for default doctor fee"
                                        className="form-input"
                                        style={{width: '100%', padding: '12px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '15px'}}
                                    />
                                </div>
                            )}

                            {form.status === "Completed" && (
                                <div style={{ padding: "16px", backgroundColor: "#F0FDFA", borderRadius: "8px", border: "1px solid #99F6E4", marginBottom: "24px" }}>
                                    <label style={{ display: "flex", alignItems: "center", gap: "12px", cursor: "pointer", color: "#0F766E", fontWeight: "600" }}>
                                        <input 
                                            type="checkbox" 
                                            name="isCashPayment" 
                                            checked={form.isCashPayment} 
                                            onChange={onCheckboxChange} 
                                            style={{ width: '20px', height: '20px', accentColor: '#0F766E' }}
                                        />
                                        Patient is paying directly with Cash
                                    </label>
                                    <p style={{ color: "#115E59", margin: "8px 0 0 32px", fontSize: "14px", lineHeight: "1.5" }}>
                                        If unchecked, a pending bill will be automatically generated for the patient to pay via Insurance or Razorpay through their portal.
                                    </p>
                                </div>
                            )}

                            <div style={{display: 'flex', gap: '16px', borderTop: '1px solid #e2e8f0', paddingTop: '24px'}}>
                                <button 
                                    type="button" 
                                    onClick={() => navigate("/doctor/appointments")} 
                                    className="btn-action-secondary"
                                    style={{padding: '12px 24px'}}
                                >
                                    Cancel
                                </button>
                                <button 
                                    type="submit" 
                                    disabled={loading} 
                                    className="btn-action-primary"
                                    style={{padding: '12px 24px', flex: 1, opacity: loading ? 0.7 : 1}}
                                >
                                    {loading ? "Updating..." : "Update Workflow Status"}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            </div>
        </div>
    )
}

export default DoctorUpdateAppointment;