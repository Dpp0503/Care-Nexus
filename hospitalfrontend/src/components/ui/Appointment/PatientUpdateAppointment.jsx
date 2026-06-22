import { useState, useEffect } from "react";
import patientGetAppointmentById from "../../../axios/Appointment/patientGetAppointmentById";
import patientGetDoctorById from "../../../axios/Patient/patientGetDoctorById";
import patientUpdateAppointment from "../../../axios/Appointment/patientUpdateAppointment";
import { useParams, useNavigate } from "react-router-dom";
import "../Profile/PatientDashboard.css";
import PatientNavbar from "../Profile/PatientNavbar.jsx";


export const PatientUpdateAppointment = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const [appointment, setAppointment] = useState(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");
    const [doctor, setDoctor] = useState(null);
    const [submitting, setSubmitting] = useState(false);

    // Form states
    const [formData, setFormData] = useState({
        doctorId: "",
        hourSlot: "",
        reason: "",
        appointmentDate: "",
    });

    const fetchDoctorById = async (doctorId) => {
        try {
            const res = await patientGetDoctorById(doctorId);
            if (res.status === 200) {
                setDoctor(res.data);
            }
        } catch (error) {
            console.error("Failed to fetch doctor", error);
        }
    };

    const fetchAppointment = async () => {
        try {
            setLoading(true);
            const res = await patientGetAppointmentById(id);
            if (res.status === 200) {
                setAppointment(res.data);
                setFormData({
                    doctorId: res.data.doctorId,
                    hourSlot: res.data.hourSlot,
                    reason: res.data.reason,
                    appointmentDate: res.data.appointmentDate
                });
                await fetchDoctorById(res.data.doctorId);
            } else {
                setError(res.message || "Failed to fetch appointment");
            }
        } catch (error) {
            setError(error.message || "Failed to fetch appointment");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchAppointment();
    }, [id]);

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            setSubmitting(true);
            setError("");
            
            const res = await patientUpdateAppointment(
                id, 
                formData.doctorId, 
                parseInt(formData.hourSlot), 
                formData.reason, 
                appointment.status, 
                formData.appointmentDate
            );

            if (res.status === 200) {
                navigate("/patient/appointments");
            } else {
                setError(res.message || "Failed to update appointment");
            }
        } catch (error) {
            if (error.response && error.response.data) {
                setError(error.response.data.message || error.response.data || "Failed to update appointment");
            } else {
                setError(error.message || "Failed to update appointment");
            }
        } finally {
            setSubmitting(false);
        }
    };

    // Generate timeslots from 9 AM to 5 PM
    const timeSlots = [
        { value: 9, label: "9:00 AM - 10:00 AM" },
        { value: 10, label: "10:00 AM - 11:00 AM" },
        { value: 11, label: "11:00 AM - 12:00 PM" },
        { value: 12, label: "12:00 PM - 1:00 PM" },
        { value: 13, label: "1:00 PM - 2:00 PM" },
        { value: 14, label: "2:00 PM - 3:00 PM" },
        { value: 15, label: "3:00 PM - 4:00 PM" },
        { value: 16, label: "4:00 PM - 5:00 PM" },
        { value: 17, label: "5:00 PM - 6:00 PM" }
    ];

    if (appointment && (appointment.status === 'Completed' || appointment.status === 'Pending_Payment')) {
        return (
            <div className="dashboard-container">
                <PatientNavbar active="Appointments" />

            <div className="main-content">
                    <div className="empty-state" style={{marginTop: '40px'}}>
                        <h2 style={{color: '#0f172a'}}>Update Restricted</h2>
                        <p>This appointment is currently <span style={{fontWeight: 'bold'}}>{appointment.status}</span> and cannot be modified.</p>
                        <button className="btn-submit" onClick={() => navigate("/patient/appointments")}>Go Back</button>
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div className="dashboard-container">
            <PatientNavbar active="Appointments" />

            {/* Main Content */}
            <div className="main-content">
                <div className="header">
                    <div>
                        <span style={{color: '#64748B', fontSize: '14px'}}>Patient Portal / Appointments / <b>Reschedule Appointment</b></span>
                    </div>
                    <div>
                        <button onClick={() => navigate("/logout")} style={{padding: '8px 16px', border: '1px solid #e2e8f0', borderRadius: '6px', background: 'white', cursor: 'pointer'}}>Logout</button>
                    </div>
                </div>

                <div className="workspace-content" style={{display: 'block', maxWidth: '800px'}}>
                    {loading && <div className="loading-overlay" style={{height: '100px'}}>Loading Details...</div>}
                    
                    {!loading && appointment && doctor && (
                        <div className="form-section">
                            <h2>Reschedule Appointment #{appointment.id}</h2>
                            
                            <div style={{backgroundColor: '#F8FAFC', padding: '16px', borderRadius: '8px', border: '1px solid #e2e8f0', marginBottom: '24px'}}>
                                <div style={{display: 'flex', gap: '24px'}}>
                                    <div>
                                        <div style={{fontSize: '12px', color: '#64748B', fontWeight: '600', textTransform: 'uppercase'}}>Doctor</div>
                                        <div style={{fontSize: '16px', color: '#0f172a', fontWeight: '500'}}>Dr. {doctor.name} ({doctor.specialization})</div>
                                    </div>
                                    <div>
                                        <div style={{fontSize: '12px', color: '#64748B', fontWeight: '600', textTransform: 'uppercase'}}>Status</div>
                                        <div style={{fontSize: '16px', color: '#0f172a'}}><span className={`badge ${appointment.status.toLowerCase()}`}>{appointment.status}</span></div>
                                    </div>
                                </div>
                            </div>

                            {error && <div style={{ color: "red", padding: "12px", backgroundColor: "#FEE2E2", borderRadius: "6px", marginBottom: "20px" }}>{error}</div>}

                            <form onSubmit={handleSubmit}>
                                <div className="form-grid">
                                    <div className="form-group">
                                        <label htmlFor="appointmentDate">New Appointment Date</label>
                                        <input 
                                            type="date" 
                                            id="appointmentDate" 
                                            value={
                                                formData.appointmentDate.includes('-') && formData.appointmentDate.split('-')[0].length === 2 
                                                ? formData.appointmentDate.split('-').reverse().join('-') 
                                                : formData.appointmentDate
                                            } 
                                            onChange={(e) => setFormData({ ...formData, appointmentDate: e.target.value })} 
                                            required
                                        />
                                    </div>

                                    <div className="form-group">
                                        <label htmlFor="hourSlot">New Time Slot</label>
                                        <select 
                                            id="hourSlot" 
                                            value={formData.hourSlot} 
                                            onChange={(e) => setFormData({ ...formData, hourSlot: e.target.value })} 
                                            required
                                        >
                                            {timeSlots.map(slot => (
                                                <option key={slot.value} value={slot.value}>{slot.label}</option>
                                            ))}
                                        </select>
                                    </div>

                                    <div className="form-group full-width">
                                        <label htmlFor="reason">Reason for Visit</label>
                                        <input 
                                            type="text" 
                                            id="reason" 
                                            value={formData.reason} 
                                            onChange={(e) => setFormData({ ...formData, reason: e.target.value })} 
                                            required
                                        />
                                    </div>
                                </div>

                                <div style={{display: 'flex', justifyContent: 'flex-end', gap: '16px', borderTop: '1px solid #e2e8f0', paddingTop: '24px', marginTop: '24px'}}>
                                    <button type="button" onClick={() => navigate("/patient/appointments")} className="btn-action-secondary" style={{padding: '12px 24px'}}>
                                        Cancel
                                    </button>
                                    <button type="submit" className="btn-submit" disabled={submitting} style={{marginTop: 0}}>
                                        {submitting ? "Updating..." : "Confirm Reschedule"}
                                    </button>
                                </div>
                            </form>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default PatientUpdateAppointment;