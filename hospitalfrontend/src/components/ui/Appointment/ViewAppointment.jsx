import { useEffect, useState} from "react";
import patientGetAppointmentById from "../../../axios/Appointment/patientGetAppointmentById";
import { useNavigate, useParams } from "react-router-dom";
import patientGetDoctorById from "../../../axios/Patient/patientGetDoctorById";
import patientCancelAppointment from "../../../axios/Appointment/patientCancelAppointment";
import "../Profile/PatientDashboard.css";
import PatientNavbar from "../Profile/PatientNavbar.jsx";


export const ViewAppointment = () => {
    const [appointment, setAppointment] = useState(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("")
    const [doctor, setDoctor] = useState(null);
    const navigate = useNavigate();

    const {id} = useParams();

    const fetchDoctorById = async(doctorId) => {
        try {
            const res = await patientGetDoctorById(doctorId);
            if(res.status === 200){
                setDoctor(res.data);
                setError("")
            }
            else {
                setError(res.message || "Failed to fetch doctor");
            }
        } catch (error) {
            setError(error.message || "Failed to fetch doctor");
        }
    }

    const fetchAppointment = async() => {
       try {
         setLoading(true);
         const res = await patientGetAppointmentById(id);
         if(res.status === 200){
            setAppointment(res.data);
            setError("")
            await fetchDoctorById(res.data.doctorId);
         }
         else {
            setError(res.message || "Failed to fetch appointment");
         }
       } catch (error) {
        setError(error.message || "Failed to fetch appointment");
       }
       finally{
        setLoading(false);
       }
    }

    const handleCancel =  async (id) => {
       if(!window.confirm("Are you sure you want to cancel this appointment?")) return;
       try {
         setLoading(true);
         const res = await patientCancelAppointment(id);
         if(res.status==200) {
            navigate("/patient/appointments");
         }
         else {
             setError(res.message || "Failed to cancel appointment");
         }
       } catch (error) {
        setError(error.message || "Failed to cancel appointment");
       }
       finally{
        setLoading(false);
       }
    }

    const handleReschedule =  async (id) => {
        navigate(`/patient/reschedule-appointment/${id}`)
    }
    
    useEffect(()=>{
        fetchAppointment();
    }, [id])

    return (
        <div className="dashboard-container">
            <PatientNavbar active="Appointments" />

            {/* Main Content */}
            <div className="main-content">
                <div className="header">
                    <div>
                        <span style={{color: '#64748B', fontSize: '14px'}}>Patient Portal / Appointments / <b>View Appointment</b></span>
                    </div>
                    <div>
                        <button onClick={() => navigate("/logout")} style={{padding: '8px 16px', border: '1px solid #e2e8f0', borderRadius: '6px', background: 'white', cursor: 'pointer'}}>Logout</button>
                    </div>
                </div>

                <div className="workspace-content" style={{display: 'block', maxWidth: '800px'}}>
                    {error && <div style={{ color: "red", padding: "16px", backgroundColor: "#FEE2E2", borderRadius: "8px", marginBottom: "24px" }}>{error}</div>}
                    {loading && <div className="loading-overlay" style={{height: '100px'}}>Loading Details...</div>}
                    
                    {!loading && !error && appointment && doctor && (
                        <div className="form-section">
                            <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px', borderBottom: '1px solid #e2e8f0', paddingBottom: '16px'}}>
                                <h2>Appointment #{appointment.id}</h2>
                                <span className={`badge ${appointment.status.toLowerCase()}`}>
                                    {appointment.status}
                                </span>
                            </div>

                            <div className="form-grid" style={{marginBottom: '32px'}}>
                                <div>
                                    <label style={{display: 'block', fontSize: '14px', color: '#64748B', fontWeight: '600', marginBottom: '4px', textTransform: 'uppercase'}}>Consulting Doctor</label>
                                    <div style={{fontSize: '18px', color: '#0f172a', fontWeight: '500'}}>Dr. {doctor.name}</div>
                                    <div style={{fontSize: '14px', color: '#0F766E'}}>{doctor.specialization}</div>
                                </div>
                                
                                <div>
                                    <label style={{display: 'block', fontSize: '14px', color: '#64748B', fontWeight: '600', marginBottom: '4px', textTransform: 'uppercase'}}>Schedule</label>
                                    <div style={{fontSize: '16px', color: '#0f172a'}}>{appointment.appointmentDate}</div>
                                    <div style={{fontSize: '14px', color: '#64748B'}}>{appointment.hourSlot >= 12 ? (appointment.hourSlot % 12 || 12) + ':00 PM' : appointment.hourSlot + ':00 AM'}</div>
                                </div>

                                <div className="form-group full-width" style={{marginTop: '16px'}}>
                                    <label style={{display: 'block', fontSize: '14px', color: '#64748B', fontWeight: '600', marginBottom: '4px', textTransform: 'uppercase'}}>Reason for Visit</label>
                                    <div style={{fontSize: '16px', color: '#0f172a', backgroundColor: '#F8FAFC', padding: '16px', borderRadius: '8px', border: '1px solid #e2e8f0'}}>{appointment.reason}</div>
                                </div>

                                <div style={{marginTop: '16px'}}>
                                    <label style={{display: 'block', fontSize: '14px', color: '#64748B', fontWeight: '600', marginBottom: '4px', textTransform: 'uppercase'}}>Department</label>
                                    <div style={{fontSize: '16px', color: '#0f172a'}}>{appointment.departmentName || 'N/A'}</div>
                                </div>

                                <div style={{marginTop: '16px'}}>
                                    <label style={{display: 'block', fontSize: '14px', color: '#64748B', fontWeight: '600', marginBottom: '4px', textTransform: 'uppercase'}}>Consultation Fee</label>
                                    <div style={{fontSize: '16px', color: '#0f172a', fontWeight: '600'}}>₹{doctor.consultationFee}</div>
                                </div>
                            </div>

                            <div style={{display: 'flex', gap: '16px', borderTop: '1px solid #e2e8f0', paddingTop: '24px'}}>
                                <button className="btn-action-secondary" onClick={() => navigate("/patient/appointments")} style={{padding: '12px 24px'}}>Back to List</button>
                                
                                {appointment.status !== 'Cancelled' && appointment.status !== 'Completed' && appointment.status !== 'Pending_Payment' && (
                                    <>
                                        <button className="btn-action-secondary" onClick={() => handleReschedule(id)} style={{padding: '12px 24px', flex: 1, textAlign: 'center'}}>Reschedule</button>
                                        <button onClick={() => handleCancel(id)} style={{padding: '12px 24px', backgroundColor: 'transparent', color: '#ef4444', border: '1px solid #ef4444', borderRadius: '6px', fontWeight: '600', cursor: 'pointer', transition: 'all 0.2s'}}>Cancel Appointment</button>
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

export default ViewAppointment;