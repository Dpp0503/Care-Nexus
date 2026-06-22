import { useState, useEffect } from "react"
import { useNavigate, useParams } from "react-router-dom"
import createPrescription from "../../../axios/Prescription/createPrescription.js"
import getDoctorAppointments from "../../../axios/Appointment/getDoctorAppointments.js";
import getPatientDetails from "../../../axios/Doctor/getPatientDetails.js";
import doctorUpdateAppointment from "../../../axios/Appointment/doctorUpdateAppointment.js";
import "./DoctorWorkspace.css";
import DoctorNavbar from "../Doctor/DoctorNavbar.jsx";


export const CreatePrescription = () => {
    const { appointmentId } = useParams();
    const navigate = useNavigate();
    
    const [loading, setLoading] = useState(false);
    const [pageLoading, setPageLoading] = useState(true);
    const [error, setError] = useState(null);
    
    const [appointment, setAppointment] = useState(null);
    const [patient, setPatient] = useState(null);
    
    const [formData, setFormData] = useState({
        appointmentId: appointmentId,
        diagnosis: "",
        instructions: "",
        medications: ""
    });

    const [status, setStatus] = useState("");

    useEffect(() => {
        const fetchDetails = async () => {
            try {
                setPageLoading(true);
                const appRes = await getDoctorAppointments();
                if (appRes.status === 200) {
                    const currentApp = appRes.data.find(a => a.id === parseInt(appointmentId));
                    if (currentApp) {
                        setAppointment(currentApp);
                        setStatus(currentApp.status);
                        
                        const patRes = await getPatientDetails(currentApp.patientId);
                        if (patRes.status === 200) {
                            setPatient(patRes.data);
                        }
                    } else {
                        setError("Appointment not found");
                    }
                }
            } catch (err) {
                setError("Failed to load clinical workspace data");
            } finally {
                setPageLoading(false);
            }
        };
        fetchDetails();
    }, [appointmentId]);

    const onChange = (e) => {
        setFormData({...formData, [e.target.name]: e.target.value});
    }

    const handleStatusChange = async (e) => {
        const newStatus = e.target.value;
        try {
            setPageLoading(true);
            await doctorUpdateAppointment({ status: newStatus }, appointmentId);
            setStatus(newStatus);
        } catch (err) {
            alert("Failed to update status");
        } finally {
            setPageLoading(false);
        }
    };

    const handleCreatePrescription = async (e) => {
        e.preventDefault();
        try {
            setLoading(true);
            const response = await createPrescription(formData);
            if(response.status === 200){
                alert("Prescription signed and saved successfully");
                navigate("/doctor/appointments");
            }
        } catch (error) {
            console.log(error);
            alert("Failed to create prescription");
        } finally {
            setLoading(false);
        }
    }

    if (pageLoading && !appointment) {
        return <div className="loading-overlay">Loading Clinical Workspace...</div>;
    }

    return (
        <div className="workspace-container">
            {/* Sidebar */}
            <DoctorNavbar active="Dashboard" />

            <div className="workspace-main">
                <div className="workspace-header">
                    <div className="workspace-header-info">
                        <h1>Clinical Action</h1>
                        <p>{appointment?.appointmentDate} | Dr. Workspace</p>
                    </div>
                    <div>
                        <select className="status-dropdown" value={status} onChange={handleStatusChange}>
                            <option value="Scheduled">Scheduled</option>
                            <option value="Completed">Completed</option>
                            <option value="Pending_Payment">Pending Payment</option>
                            <option value="Cancelled">Cancelled</option>
                        </select>
                    </div>
                </div>

                <div className="workspace-content">
                    {/* Left Pane - Patient Overview */}
                    <div className="patient-overview-pane">
                        <h2>Patient Overview</h2>
                        {error && <p style={{color: "red"}}>{error}</p>}
                        
                        {patient ? (
                            <>
                                <div className="patient-info-block">
                                    <label>Demographics</label>
                                    <p><strong>Name:</strong> {patient.firstName} {patient.lastName}</p>
                                    <p><strong>Age:</strong> {patient.age} &nbsp;&nbsp; <strong>Blood Group:</strong> {patient.bloodGroup}</p>
                                </div>
                                <div className="patient-info-block">
                                    <label>Contact</label>
                                    <p>{patient.phoneNumber}</p>
                                    <p>{patient.address}</p>
                                </div>
                                <div className="patient-info-block">
                                    <label>Medical History</label>
                                    <p>{patient.medicalHistory || "None recorded"}</p>
                                </div>
                                <div className="patient-info-block">
                                    <label>Allergies</label>
                                    <p>{patient.allergies || "None recorded"}</p>
                                </div>
                            </>
                        ) : (
                            <p>Loading patient data...</p>
                        )}
                    </div>

                    {/* Right Pane - Clinical Action */}
                    <div className="clinical-action-pane">
                        <h2>Create Prescription</h2>
                        {loading && <div className="loading-overlay">Saving...</div>}
                        <form className="prescription-form" onSubmit={handleCreatePrescription}>
                            <div className="form-group">
                                <label htmlFor="diagnosis">Diagnosis</label>
                                <textarea id="diagnosis" name="diagnosis" value={formData.diagnosis} onChange={onChange} placeholder="Enter clinical diagnosis here..." required />
                            </div>
                            <div className="form-group">
                                <label htmlFor="instructions">Instructions</label>
                                <textarea id="instructions" name="instructions" value={formData.instructions} onChange={onChange} placeholder="Enter patient instructions here..." required />
                            </div>
                            <div className="form-group">
                                <label htmlFor="medications">Prescription Medications</label>
                                <textarea id="medications" name="medications" value={formData.medications} onChange={onChange} placeholder="e.g. Paracetamol 500mg - 1 tab after meals" required />
                            </div>
                            <button type="submit" className="btn-sign-save">Sign & Save Prescription</button>
                        </form>
                    </div>
                </div>
            </div>
        </div>
    )
}