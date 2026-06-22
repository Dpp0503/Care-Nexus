import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { getPatientProfile } from "../../../axios/getPatientProfile.js";
import getPatientAppointments from "../../../axios/Appointment/getPatientAppointments.js";
import patientGetMyBills from "../../../axios/Bills/patientGetMyBills.js";
import { useSelector, useDispatch } from "react-redux";
import { setPatient, unsetPatient } from "../../../slice/patientSlice.js";
import deletePatient from "../../../axios/Patient/deletePatient.js";
import "./PatientDashboard.css";
import PatientNavbar from "../Profile/PatientNavbar.jsx";


export const PatientHomeComponent = () => {
    const [error, setError] = useState("");
    const [isLoading, setIsLoading] = useState(true);
    const [appointments, setAppointments] = useState([]);
    const [bills, setBills] = useState([]);
    const navigate = useNavigate();
    const patient = useSelector((state) => state.patient);
    const dispatch = useDispatch();
    
    useEffect(() => {
        async function fetchData() {
            try {
                setError("");
                setIsLoading(true);
                const profileRes = await getPatientProfile();
                const profile = profileRes.data;
                
                if (profile.firstName == null || profile.lastName == null || profile.phoneNumber == null) {
                    navigate("/update-patient-profile");
                    return;
                } else {
                    dispatch(setPatient(profile));
                }

                // Fetch appointments & bills concurrently
                const [appRes, billRes] = await Promise.all([
                    getPatientAppointments().catch(() => ({ data: [] })),
                    patientGetMyBills().catch(() => ({ data: [] }))
                ]);
                
                if (appRes && appRes.data) {
                    // Sort by id or date to show upcoming
                    setAppointments(appRes.data);
                }
                if (billRes && billRes.data) {
                    setBills(billRes.data);
                }

            } catch (error) {
                setError("Failed to fetch dashboard data");
            } finally {
                setIsLoading(false);
            }
        }
        fetchData();
    }, [navigate, dispatch]);

    const handleDeleteProfile = async () => {
       if(!window.confirm("Are you sure you want to delete your profile?")) return;
       try {
         setIsLoading(true);
         const result = await deletePatient(patient.id);
         if(result.status === 200) {
             dispatch(unsetPatient());
             navigate("/logout");
         } else {
             setError(result.data || "Failed to delete patient profile");
         }
       } catch (error) {
           setError(error.data || "Failed to delete patient profile");
       } finally {
           setIsLoading(false);
       }
    }

    const pendingBill = bills.find(b => b.status === "PENDING" || b.status === "OVERDUE");

    const formatTime = (hourSlot) => {
        if (hourSlot == null) return "N/A";
        const ampm = hourSlot >= 12 ? 'PM' : 'AM';
        const hours12 = hourSlot % 12 || 12;
        return `${hours12}:00 ${ampm}`;
    }

    if (isLoading) return <div style={{padding: '40px', textAlign: 'center'}}>Loading CareNexus Dashboard...</div>;

    return (
        <div className="dashboard-container">
            <PatientNavbar active="Dashboard" />

            {/* Main Content */}
            <div className="main-content">
                <div className="header">
                    <div>
                        <span style={{color: '#64748B', fontSize: '14px'}}>Patient Portal / <b>Dashboard</b></span>
                    </div>
                    <div>
                        <button onClick={() => navigate("/logout")} style={{padding: '8px 16px', border: '1px solid #e2e8f0', borderRadius: '6px', background: 'white', cursor: 'pointer'}}>Logout</button>
                    </div>
                </div>

                {error && <div style={{color: "red", padding: "10px", background: "#fee2e2", borderRadius: "6px", marginBottom: "20px"}}>{error}</div>}

                <div className="welcome-banner">
                    <h1>Good morning, {patient.firstName || 'Patient'}</h1>
                    <p>Here is your daily health summary and pending actions.</p>
                </div>

                {pendingBill && (
                    <div className="priority-card">
                        <div className="priority-card-info">
                            <h2>Action Required: Pending Bill</h2>
                            <p>You have an unpaid bill of ₹{pendingBill.amount} for Appointment #{pendingBill.appointment}</p>
                        </div>
                        <button className="btn-pay-now" onClick={() => navigate(`/patient/pay-bill/${pendingBill.id}`)}>
                            Pay Now
                        </button>
                    </div>
                )}

                <div className="quick-actions">
                    <div className="action-card" onClick={() => navigate("/departments")}>
                        <h3>Book Appointment</h3>
                        <p>Find a doctor and schedule a visit</p>
                    </div>
                    <div className="action-card" onClick={() => navigate("/patient/insurance")}>
                        <h3>My Insurance</h3>
                        <p>View your active coverage</p>
                    </div>
                    <div className="action-card" onClick={() => navigate("/update-patient-profile")}>
                        <h3>My Medical Profile</h3>
                        <p>Update your vitals and history</p>
                    </div>
                </div>

                <div className="timeline-section">
                    <h2>Upcoming Appointments</h2>
                    {appointments.filter(a => a.status === "Scheduled").length === 0 ? (
                        <p style={{color: '#64748B'}}>No upcoming appointments scheduled.</p>
                    ) : (
                        appointments.filter(a => a.status === "Scheduled").slice(0, 5).map(app => (
                            <div className="appointment-item" key={app.id}>
                                <div className="appointment-info">
                                    <h4>Dr. {app.doctorName || `ID ${app.doctorId}`}</h4>
                                    <p>{app.appointmentDate} at {formatTime(app.hourSlot)} - {app.reason}</p>
                                </div>
                                <span className={`badge ${app.status.toLowerCase()}`}>{app.status}</span>
                            </div>
                        ))
                    )}
                </div>
            </div>
        </div>
    )
}

export default PatientHomeComponent;