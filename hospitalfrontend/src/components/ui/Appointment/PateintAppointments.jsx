import getPatientAppointments from "../../../axios/Appointment/getPatientAppointments.js";
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import "../Profile/PatientDashboard.css";
import PatientNavbar from "../Profile/PatientNavbar.jsx";


export const PatientAppointments = () => {
    const [loading, setLoading] = useState(false)
    const [error, setError] = useState("");
    const [appointments, setAppointments] = useState([]);
    const navigate = useNavigate();

    const fetchData = async () => {
        try {
            setLoading(true);
            const appRes = await getPatientAppointments();

            if (appRes.status === 200) {
                setAppointments(appRes.data);
            }
        } catch(error) {
            setError(error.message || "Failed to fetch data");
        } finally {
            setLoading(false);
        }
    }

    useEffect(()=>{
        fetchData();
    },[])

    const formatTime = (hourSlot) => {
        if (hourSlot === null || hourSlot === undefined) return "N/A";
        const ampm = hourSlot >= 12 ? 'PM' : 'AM';
        const hours12 = hourSlot % 12 || 12;
        return `${hours12}:00 ${ampm} - ${hours12 === 12 ? 1 : hours12 + 1}:00 ${hourSlot + 1 >= 12 && hourSlot !== 23 ? 'PM' : 'AM'}`;
    }

    return(
        <div className="dashboard-container">
            <PatientNavbar active="Appointments" />

            {/* Main Content */}
            <div className="main-content">
                <div className="header">
                    <div>
                        <span style={{color: '#64748B', fontSize: '14px'}}>Patient Portal / <b>My Appointments</b></span>
                    </div>
                    <div>
                        <button onClick={() => navigate("/logout")} style={{padding: '8px 16px', border: '1px solid #e2e8f0', borderRadius: '6px', background: 'white', cursor: 'pointer'}}>Logout</button>
                    </div>
                </div>

                <div className="workspace-content" style={{display: 'block'}}>
                    <div className="workspace-table-section" style={{marginTop: 0}}>
                        <h2>My Appointments History</h2>
                        {error && <div style={{ color: "red", padding: "16px", backgroundColor: "#FEE2E2", borderRadius: "8px", marginBottom: "16px" }}>{error}</div>}
                        {loading && <div className="loading-overlay" style={{height: '100px'}}>Loading appointments...</div>}
                        
                        {!loading && !error && appointments.length === 0 ? (
                            <div className="empty-state">
                                <h3 style={{ color: "#0f172a", margin: "0 0 8px 0" }}>No Appointments Scheduled</h3>
                                <p style={{ margin: 0 }}>You do not have any upcoming or past appointments.</p>
                                <button className="btn-submit" onClick={() => navigate("/departments")} style={{marginTop: '16px'}}>Book Now</button>
                            </div>
                        ) : (
                            !loading && !error && (
                                <table className="workspace-data-table">
                                    <thead>
                                        <tr>
                                            <th>Doctor</th>
                                            <th>Date & Time</th>
                                            <th>Reason</th>
                                            <th>Status</th>
                                            <th>Actions</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {appointments.map((appointment) => (
                                            <tr key={appointment.id}>
                                                <td style={{fontWeight: '500'}}>Dr. {appointment.doctorName || `ID: ${appointment.doctorId}`}</td>
                                                <td>
                                                    <div style={{color: '#0f172a', fontWeight: '500'}}>{appointment.appointmentDate}</div>
                                                    <div style={{color: '#64748B', fontSize: '14px'}}>{formatTime(appointment.hourSlot)}</div>
                                                </td>
                                                <td>{appointment.reason}</td>
                                                <td>
                                                    <span className={`badge ${appointment.status.toLowerCase()}`}>
                                                        {appointment.status}
                                                    </span>
                                                </td>
                                                <td>
                                                    <div style={{ display: "flex", gap: "8px" }}>
                                                        <button 
                                                            className="btn-action-secondary" 
                                                            onClick={() => navigate(`/patient/view-appointment/${appointment.id}`)}
                                                        >
                                                            View
                                                        </button>
                                                        
                                                        {appointment.prescriptionId && (
                                                            <button 
                                                                className="btn-action-secondary" 
                                                                onClick={() => navigate(`/patient/view-prescription/${appointment.prescriptionId}`)}
                                                            >
                                                                Prescription
                                                            </button>
                                                        )}

                                                        {appointment.status === "Pending_Payment" && (
                                                            <button 
                                                                className="btn-action-primary" 
                                                                onClick={() => navigate(`/patient/pay-bills/${appointment.id}`)}
                                                            >
                                                                Pay Bill
                                                            </button>
                                                        )}
                                                    </div>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            )
                        )}
                    </div>
                </div>
            </div>
        </div>
    )
}

export default PatientAppointments;