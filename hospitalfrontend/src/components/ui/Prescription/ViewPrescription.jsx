import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import getPrescriptionById from "../../../axios/Prescription/getPrescriptionById.js";
import "./DoctorWorkspace.css";
import DoctorNavbar from "../Doctor/DoctorNavbar.jsx";


export const ViewPrescription = () => {
    const { prescriptionId } = useParams();
    const navigate = useNavigate();
    const [prescription, setPrescription] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    useEffect(() => {
        const fetchPrescription = async () => {
            try {
                setLoading(true);
                const response = await getPrescriptionById(prescriptionId);
                if (response.status === 200) {
                    setPrescription(response.data);
                } else {
                    setError("Failed to fetch prescription details.");
                }
            } catch (err) {
                console.error(err);
                setError("An error occurred while fetching prescription.");
            } finally {
                setLoading(false);
            }
        };

        if (prescriptionId) {
            fetchPrescription();
        }
    }, [prescriptionId]);

    return (
        <div className="workspace-container">
            <DoctorNavbar active="Dashboard" />

            <div className="workspace-main" style={{overflowY: 'auto'}}>
                <div className="workspace-header">
                    <div className="workspace-header-info">
                        <h1>Prescription Records</h1>
                        <p>Document ID: #{prescriptionId}</p>
                    </div>
                    <div>
                        <button onClick={() => navigate("/logout")} style={{padding: '8px 16px', border: '1px solid #e2e8f0', borderRadius: '6px', background: 'white', cursor: 'pointer'}}>Logout</button>
                    </div>
                </div>

                <div className="workspace-content" style={{display: 'block'}}>
                    {loading && <div className="loading-overlay" style={{height: '100px'}}>Loading prescription...</div>}
                    {error && <div style={{ color: "red", padding: "16px", backgroundColor: "#FEE2E2", borderRadius: "8px", marginBottom: "16px" }}>{error}</div>}

                    {!loading && !error && prescription && (
                        <div className="workspace-table-section" style={{marginTop: 0, maxWidth: '800px'}}>
                            <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px', borderBottom: '1px solid #e2e8f0', paddingBottom: '16px'}}>
                                <div>
                                    <h2 style={{margin: '0 0 4px 0', color: '#0f172a'}}>Clinical Prescription</h2>
                                    <span style={{fontSize: '14px', color: '#64748B'}}>Ref: #{prescription.id}</span>
                                </div>
                                <div className="badge active">SIGNED & SAVED</div>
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
                                    <div style={{padding: '16px', backgroundColor: '#F8FAFC', borderRadius: '6px', border: '1px solid #e2e8f0', color: '#0f172a', whiteSpace: 'pre-wrap', lineHeight: '1.6'}}>
                                        {prescription.medications || "N/A"}
                                    </div>
                                </div>

                                <div className="form-group" style={{marginBottom: '24px'}}>
                                    <label style={{display: 'block', fontSize: '13px', color: '#64748B', fontWeight: '600', textTransform: 'uppercase', marginBottom: '8px'}}>Clinical Instructions</label>
                                    <div style={{padding: '16px', backgroundColor: '#F8FAFC', borderRadius: '6px', border: '1px solid #e2e8f0', color: '#0f172a', whiteSpace: 'pre-wrap', lineHeight: '1.6'}}>
                                        {prescription.instructions || "N/A"}
                                    </div>
                                </div>
                            </div>

                            <div style={{display: 'flex', gap: '12px', borderTop: '1px solid #e2e8f0', paddingTop: '20px'}}>
                                <button 
                                    className="btn-action-primary"
                                    onClick={() => navigate(`/doctor/update-prescription/${prescription.id}`, { state: { prescription } })}
                                >
                                    Update Prescription
                                </button>
                                <button 
                                    className="btn-action-secondary"
                                    onClick={() => navigate("/doctor/appointments")}
                                >
                                    Back to Appointments
                                </button>
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default ViewPrescription;
