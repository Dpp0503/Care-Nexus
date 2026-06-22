import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import getDoctorAppointments from "../../../axios/Appointment/getDoctorAppointments";
import getPatientDetails from "../../../axios/Doctor/getPatientDetails";
import PatientModal from "../../../layouts/Profile/PatientModal";
import "../Prescription/DoctorWorkspace.css";
import DoctorNavbar from "../Doctor/DoctorNavbar.jsx";


export const DoctorAppointments = () => {
    const navigate = useNavigate();
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [appointments, setAppointments] = useState([]);
    
    const [selectedPatient, setSelectedPatient] = useState(null);
    const [patientModalLoading, setPatientModalLoading] = useState(false);

    const formatTime = (hourSlot) => {
        if (hourSlot === null || hourSlot === undefined) return "N/A";
        const ampm = hourSlot >= 12 ? 'PM' : 'AM';
        const hours12 = hourSlot % 12 || 12;
        return `${hours12}:00 ${ampm} - ${hours12 === 12 ? 1 : hours12 + 1}:00 ${hourSlot + 1 >= 12 && hourSlot !== 23 ? 'PM' : 'AM'}`;
    };

    const formatDate = (dateString) => {
        if (!dateString) return "N/A";
        const date = new Date(dateString);
        return date.toLocaleDateString();
    };

    const fetchPatientDetails = async (patientId) => {
        try {
            setPatientModalLoading(true);
            setSelectedPatient(null);
            const res = await getPatientDetails(patientId);
            if (res.status === 200) {
                setSelectedPatient(res.data);
            } else {
                alert(res.message || "Failed to fetch patient details");
            }
        } catch (error) {
            alert(error.message || "Failed to fetch patient details");
        } finally {
            setPatientModalLoading(false);
        }
    };

    const fetchDoctorAppointments = async () => {
        try {
            setLoading(true);
            const res = await getDoctorAppointments();
            if (res.status === 200) {
                setAppointments(res.data);
            } else {
                setError(res.message || "Failed to fetch appointments");
            }
        } catch (error) {
            setError(error.message || "Failed to fetch appointments");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchDoctorAppointments();
    }, []);

    const closePatientModal = () => {
        setSelectedPatient(null);
    };

    return (
        <div className="workspace-container">
            <DoctorNavbar active="Appointments" />

            <div className="workspace-main" style={{overflowY: 'auto'}}>
                <div className="workspace-header">
                    <div className="workspace-header-info">
                        <h1>Doctor Portal</h1>
                        <p>Appointments</p>
                    </div>
                    <div>
                        <button onClick={() => navigate("/logout")} style={{padding: '8px 16px', border: '1px solid #e2e8f0', borderRadius: '6px', background: 'white', cursor: 'pointer'}}>Logout</button>
                    </div>
                </div>

                <div className="workspace-content" style={{padding: '40px', display: 'block'}}>
                    <div className="workspace-table-section" style={{marginTop: 0}}>
                        <h2>My Appointments Schedule</h2>
                        {error && <div style={{ color: "red", marginBottom: "10px" }}>{error}</div>}
                        {loading && <div className="loading-overlay" style={{height: '100px'}}>Loading your schedule...</div>}
                        
                        {!loading && appointments.length === 0 ? (
                            <div className="empty-state">No appointments scheduled.</div>
                        ) : (
                            !loading && (
                                <table className="workspace-data-table">
                                    <thead>
                                        <tr>
                                            <th>ID</th>
                                            <th>Date</th>
                                            <th>Time</th>
                                            <th>Reason</th>
                                            <th>Status</th>
                                            <th>Patient Actions</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {appointments.map((appointment) => (
                                            <tr key={appointment.id}>
                                                <td>#{appointment.id}</td>
                                                <td>{formatDate(appointment.appointmentDate)}</td>
                                                <td>{formatTime(appointment.hourSlot)}</td>
                                                <td>{appointment.reason}</td>
                                                <td>
                                                    <span className={`badge ${appointment.status.toLowerCase()}`}>
                                                        {appointment.status}
                                                    </span>
                                                </td>
                                                <td>
                                                    <div style={{ display: "flex", gap: "8px" }}>
                                                        <button 
                                                            onClick={() => fetchPatientDetails(appointment.patientId)}
                                                            className="btn-action-secondary"
                                                        >
                                                            {patientModalLoading && selectedPatient?.id === appointment.patientId ? "Loading..." : "View Patient"}
                                                        </button>
                                                        <button 
                                                            onClick={() => navigate(`/doctor/update-appointment/${appointment.id}`, { state: { appointment } })}
                                                            className="btn-action-secondary"
                                                        >
                                                            Update Status
                                                        </button>
                                                        {appointment.prescriptionId ? (
                                                            <button 
                                                                onClick={() => navigate(`/doctor/view-prescription/${appointment.prescriptionId}`)}
                                                                className="btn-action-primary"
                                                                style={{backgroundColor: '#0284C7'}}
                                                            >
                                                                View Prescription
                                                            </button>
                                                        ) : (
                                                            <button 
                                                                onClick={() => navigate(`/doctor/create-prescription/${appointment.id}`)}
                                                                className="btn-action-primary"
                                                            >
                                                                Create Prescription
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

            <PatientModal patient={selectedPatient} onClose={closePatientModal} />
        </div>
    );
};

export default DoctorAppointments;