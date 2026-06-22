import { useEffect, useState } from "react";
import { patientGetPrescriptionById } from "../../../axios/Prescription/patientGetPrescriptionById";
import { useNavigate, useParams } from "react-router-dom";
import "../Profile/PatientDashboard.css";
import PatientNavbar from "../Profile/PatientNavbar.jsx";


export const PatientViewPrescription = () => {
    const {prescriptionId} = useParams();
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");
    const [prescription, setPrescription] = useState(null);
    const navigate = useNavigate();


    const fetchPrescription = async (prescriptionId) => {
        try {
            setLoading(true);
            const res = await patientGetPrescriptionById(prescriptionId);

            if(res.status === 200) {
                setPrescription(res.data);
            } else {
                setError(res.message || "Failed to fetch prescription");
            }
        } catch (error) {
            setError(error.message || "Failed to fetch prescription");
        } finally {
            setLoading(false);
        }
    } 

    useEffect( () =>{
        fetchPrescription(prescriptionId);
    },[prescriptionId])

    return (
        <div className="dashboard-container">
            <PatientNavbar active="Appointments" />

            <div className="main-content">
                <div className="header">
                    <div>
                        <span style={{color: '#64748B', fontSize: '14px'}}>
                            Patient Portal / Appointments / <b>View Prescription</b>
                        </span>
                    </div>
                    <div>
                        <button onClick={() => navigate("/logout")} style={{padding: '8px 16px', border: '1px solid #e2e8f0', borderRadius: '6px', background: 'white', cursor: 'pointer'}}>Logout</button>
                    </div>
                </div>

                <div className="workspace-content" style={{display: 'block'}}>
                    {loading && <div className="loading-overlay" style={{height: '100px'}}>Loading Prescription...</div>}
                    {error && <div style={{ color: "red", padding: "16px", backgroundColor: "#FEE2E2", borderRadius: "8px", marginBottom: "16px" }}>{error}</div>}
                    {!loading && !error && !prescription && <div className="empty-state">No Prescription Found</div>}
                    
                    {!loading && !error && prescription && (
                        <div className="workspace-table-section" style={{marginTop: 0, maxWidth: '800px'}}>
                            <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px', borderBottom: '1px solid #e2e8f0', paddingBottom: '16px'}}>
                                <div>
                                    <h2 style={{margin: '0 0 4px 0', color: '#0f172a'}}>Medical Prescription</h2>
                                    <span style={{fontSize: '14px', color: '#64748B'}}>Ref: #{prescription.id}</span>
                                </div>
                                <div className="badge active">ISSUED BY CLINIC</div>
                            </div>

                            <div className="form-section">
                                <div className="form-group" style={{marginBottom: '20px'}}>
                                    <label style={{display: 'block', fontSize: '13px', color: '#64748B', fontWeight: '600', textTransform: 'uppercase', marginBottom: '8px'}}>Diagnosis</label>
                                    <div style={{padding: '16px', backgroundColor: '#F8FAFC', borderRadius: '6px', border: '1px solid #e2e8f0', color: '#0f172a', fontWeight: '500'}}>
                                        {prescription.diagnosis || "N/A"}
                                    </div>
                                </div>

                                <div className="form-group" style={{marginBottom: '20px'}}>
                                    <label style={{display: 'block', fontSize: '13px', color: '#64748B', fontWeight: '600', textTransform: 'uppercase', marginBottom: '8px'}}>Medications</label>
                                    <div style={{padding: '16px', backgroundColor: '#e0f2fe', borderRadius: '6px', border: '1px solid #bae6fd', color: '#0369a1', whiteSpace: 'pre-wrap', lineHeight: '1.6', fontWeight: '500'}}>
                                        {prescription.medications || "N/A"}
                                    </div>
                                </div>

                                <div className="form-group" style={{marginBottom: '24px'}}>
                                    <label style={{display: 'block', fontSize: '13px', color: '#64748B', fontWeight: '600', textTransform: 'uppercase', marginBottom: '8px'}}>Doctor's Instructions</label>
                                    <div style={{padding: '16px', backgroundColor: '#F8FAFC', borderRadius: '6px', border: '1px solid #e2e8f0', color: '#0f172a', whiteSpace: 'pre-wrap', lineHeight: '1.6'}}>
                                        {prescription.instructions || "N/A"}
                                    </div>
                                </div>
                            </div>

                            <div style={{display: 'flex', gap: '12px', borderTop: '1px solid #e2e8f0', paddingTop: '20px'}}>
                                <button 
                                    className="btn-action-secondary"
                                    onClick={() => navigate("/patient/appointments")}
                                >
                                    ← Back to Appointments
                                </button>
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </div>
    )
}

export default PatientViewPrescription;