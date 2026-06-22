import { useState, useEffect } from "react";
import { useParams, useNavigate, useLocation } from "react-router-dom";
import updatePrescription from "../../../axios/Prescription/updatePrescription.js";
import getPrescriptionById from "../../../axios/Prescription/getPrescriptionById.js";
import "./DoctorWorkspace.css";
import DoctorNavbar from "../Doctor/DoctorNavbar.jsx";


export const UpdatePrescription = () => {
    const { prescriptionId } = useParams();
    const navigate = useNavigate();
    const location = useLocation();

    const [loading, setLoading] = useState(false);
    const [initialFetchLoading, setInitialFetchLoading] = useState(true);
    const [error, setError] = useState(null);
    const [formData, setFormData] = useState({
        diagnosis: "",
        instructions: "",
        medications: ""
    });

    useEffect(() => {
        const fetchPrescription = async () => {
            try {
                if (location.state?.prescription) {
                    const p = location.state.prescription;
                    setFormData({
                        diagnosis: p.diagnosis || "",
                        instructions: p.instructions || "",
                        medications: p.medications || ""
                    });
                    setInitialFetchLoading(false);
                    return;
                }

                const response = await getPrescriptionById(prescriptionId);
                if (response.status === 200) {
                    const p = response.data;
                    setFormData({
                        diagnosis: p.diagnosis || "",
                        instructions: p.instructions || "",
                        medications: p.medications || ""
                    });
                } else {
                    setError("Failed to fetch prescription details.");
                }
            } catch (err) {
                console.error(err);
                setError("An error occurred while fetching prescription.");
            } finally {
                setInitialFetchLoading(false);
            }
        };

        if (prescriptionId) {
            fetchPrescription();
        }
    }, [prescriptionId, location.state]);

    const onChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleUpdatePrescription = async (e) => {
        e.preventDefault();
        try {
            setLoading(true);
            setError(null);
            const response = await updatePrescription(prescriptionId, formData);
            if (response.status === 200) {
                alert("Prescription updated successfully");
                navigate(`/doctor/view-prescription/${prescriptionId}`);
            } else {
                setError("Failed to update prescription.");
            }
        } catch (err) {
            console.error(err);
            setError("An error occurred while updating the prescription.");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="workspace-container">
            <DoctorNavbar active="Dashboard" />

            <div className="workspace-main" style={{overflowY: 'auto'}}>
                <div className="workspace-header">
                    <div className="workspace-header-info">
                        <h1>Update Prescription</h1>
                        <p>Document ID: #{prescriptionId}</p>
                    </div>
                    <div>
                        <button onClick={() => navigate("/logout")} style={{padding: '8px 16px', border: '1px solid #e2e8f0', borderRadius: '6px', background: 'white', cursor: 'pointer'}}>Logout</button>
                    </div>
                </div>

                <div className="workspace-content" style={{display: 'block'}}>
                    {initialFetchLoading && <div className="loading-overlay" style={{height: '100px'}}>Loading form...</div>}
                    {error && <div style={{ color: "red", padding: "16px", backgroundColor: "#FEE2E2", borderRadius: "8px", marginBottom: "16px" }}>{error}</div>}

                    {!initialFetchLoading && !error && (
                        <div className="workspace-table-section" style={{marginTop: 0, maxWidth: '800px'}}>
                            <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px', borderBottom: '1px solid #e2e8f0', paddingBottom: '16px'}}>
                                <div>
                                    <h2 style={{margin: '0 0 4px 0', color: '#0f172a'}}>Modify Clinical Record</h2>
                                    <span style={{fontSize: '14px', color: '#64748B'}}>Please ensure accuracy before saving</span>
                                </div>
                            </div>

                            <form onSubmit={handleUpdatePrescription} className="form-section">
                                <div className="form-group" style={{marginBottom: '20px'}}>
                                    <label htmlFor="diagnosis" style={{display: 'block', fontSize: '13px', color: '#64748B', fontWeight: '600', textTransform: 'uppercase', marginBottom: '8px'}}>Diagnosis</label>
                                    <input 
                                        type="text" 
                                        id="diagnosis" 
                                        name="diagnosis" 
                                        value={formData.diagnosis} 
                                        onChange={onChange} 
                                        className="form-input"
                                        style={{width: '100%', padding: '12px', borderRadius: '6px', border: '1px solid #e2e8f0', fontSize: '15px'}}
                                    />
                                </div>

                                <div className="form-group" style={{marginBottom: '20px'}}>
                                    <label htmlFor="medications" style={{display: 'block', fontSize: '13px', color: '#64748B', fontWeight: '600', textTransform: 'uppercase', marginBottom: '8px'}}>Medications</label>
                                    <textarea 
                                        id="medications" 
                                        name="medications" 
                                        value={formData.medications} 
                                        onChange={onChange} 
                                        rows="4"
                                        className="form-input"
                                        style={{width: '100%', padding: '12px', borderRadius: '6px', border: '1px solid #e2e8f0', resize: "vertical", fontSize: '15px'}}
                                    />
                                </div>

                                <div className="form-group" style={{marginBottom: '24px'}}>
                                    <label htmlFor="instructions" style={{display: 'block', fontSize: '13px', color: '#64748B', fontWeight: '600', textTransform: 'uppercase', marginBottom: '8px'}}>Clinical Instructions</label>
                                    <textarea 
                                        id="instructions" 
                                        name="instructions" 
                                        value={formData.instructions} 
                                        onChange={onChange} 
                                        rows="4"
                                        className="form-input"
                                        style={{width: '100%', padding: '12px', borderRadius: '6px', border: '1px solid #e2e8f0', resize: "vertical", fontSize: '15px'}}
                                    />
                                </div>
                                
                                <div style={{display: 'flex', gap: '12px', borderTop: '1px solid #e2e8f0', paddingTop: '20px'}}>
                                    <button 
                                        type="submit" 
                                        disabled={loading}
                                        className="btn-action-primary"
                                        style={{opacity: loading ? 0.7 : 1}}
                                    >
                                        {loading ? "Saving..." : "Save Changes"}
                                    </button>
                                    <button 
                                        type="button"
                                        onClick={() => navigate(`/doctor/view-prescription/${prescriptionId}`)}
                                        className="btn-action-secondary"
                                    >
                                        Cancel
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

export default UpdatePrescription;
