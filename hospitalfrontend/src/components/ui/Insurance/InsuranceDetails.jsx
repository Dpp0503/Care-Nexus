import { useEffect, useState } from "react";
import patientGetMyInsurance from "../../../axios/Insurance/patientGetMyInsurance";
import patientAddInsurance from "../../../axios/Insurance/patientAddInsurance";
import patientUpdateInsurance from "../../../axios/Insurance/patientUpdateInsurance";
import { patientDeleteInsurance } from "../../../axios/Insurance/patientDeleteInsurance";
import { getPatientProfile } from "../../../axios/getPatientProfile.js";
import { useNavigate } from "react-router-dom";
import "../Profile/PatientDashboard.css";
import PatientNavbar from "../Profile/PatientNavbar.jsx";


export const InsuranceDetails = () => {
    const [insurance, setInsurance] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [isEditing, setIsEditing] = useState(false);
    const [patientId, setPatientId] = useState(null);
    const navigate = useNavigate();

    const [form, setForm] = useState({
        policyNumber: "",
        provider: "",
        coverage: "",
        startDate: "",
        endDate: "",
        status: "PENDING"
    });

    const fetchData = async () => {
        try {
            setLoading(true);
            
            // 1. Fetch Patient Profile directly to avoid Redux state loss on refresh
            const profileRes = await getPatientProfile();
            setPatientId(profileRes.data.id);

            // 2. Fetch Insurance Details
            const res = await patientGetMyInsurance();
            if (res.data) {
                setInsurance(res.data);
                setForm({
                    policyNumber: res.data.policyNumber,
                    provider: res.data.provider,
                    coverage: res.data.coverage,
                    startDate: res.data.startDate,
                    endDate: res.data.endDate,
                    status: res.data.status
                });
            }
        } catch (err) {
            // 404 or missing insurance is fine, they just need to add one.
            console.log("No insurance found or error:", err);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchData();
    }, []);

    const handleChange = (e) => {
        setForm({ ...form, [e.target.name]: e.target.value });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        
        if (!patientId) {
            alert("Patient profile is incomplete or missing ID. Please complete your profile first.");
            return;
        }

        try {
            setLoading(true);
            const payload = {
                ...form,
                status: 'PENDING', // Force re-verification on any patient edits
                patientId: patientId 
            };

            let res;
            if (insurance && insurance.id) {
                res = await patientUpdateInsurance(insurance.id, payload);
            } else {
                res = await patientAddInsurance(payload);
            }

            if (res.status === 200) {
                alert(insurance ? "Insurance updated successfully!" : "Insurance added successfully!");
                setIsEditing(false);
                fetchData();
            }
        } catch (err) {
            setError(`Error ${err.response?.status || ''}: ` + (err.response?.data?.message || err.response?.data || err.message || "Failed to save insurance details."));
        } finally {
            setLoading(false);
        }
    };

    const handleDelete = async () => {
        if(!window.confirm("Are you sure you want to delete your active insurance plan?")) return;
        try {
            setLoading(true);
            await patientDeleteInsurance(insurance.id);
            setInsurance(null);
            setForm({
                policyNumber: "",
                provider: "",
                coverage: "",
                startDate: "",
                endDate: "",
                status: "PENDING"
            });
            setIsEditing(false);
        } catch (err) {
            alert("Failed to delete insurance.");
        } finally {
            setLoading(false);
        }
    };

    const calculateUsagePercentage = () => {
        if (!insurance) return 0;
        const pct = (insurance.totalClaimed / insurance.coverage) * 100;
        return pct > 100 ? 100 : pct;
    };

    return (
        <div className="dashboard-container">
            <PatientNavbar active="Insurance" />

            {/* Main Content */}
            <div className="main-content">
                <div className="header">
                    <div>
                        <span style={{color: '#64748B', fontSize: '14px'}}>Patient Portal / <b>My Insurance</b></span>
                    </div>
                    <div>
                        <button onClick={() => navigate("/logout")} style={{padding: '8px 16px', border: '1px solid #e2e8f0', borderRadius: '6px', background: 'white', cursor: 'pointer'}}>Logout</button>
                    </div>
                </div>

                <div className="workspace-content" style={{display: 'block', maxWidth: '800px'}}>
                    {loading && !isEditing && <div className="loading-overlay" style={{height: '100px'}}>Loading Insurance Data...</div>}
                    {error && <div style={{ color: "red", padding: "16px", backgroundColor: "#FEE2E2", borderRadius: "8px", marginBottom: "24px" }}>{error}</div>}

                    {!loading && (!insurance || isEditing) ? (
                        <div className="form-section">
                            <h2 style={{borderBottom: 'none', marginBottom: '8px'}}>{insurance ? "Edit Insurance Plan" : "Add Health Insurance"}</h2>
                            <p style={{color: '#64748B', marginBottom: '32px'}}>Submit your primary health insurance provider details to enable direct billing.</p>
                            
                            <form onSubmit={handleSubmit}>
                                <div className="form-grid">
                                    <div className="form-group full-width">
                                        <label>Provider Name</label>
                                        <input type="text" name="provider" value={form.provider} onChange={handleChange} required placeholder="e.g. Blue Cross Blue Shield" />
                                    </div>
                                    <div className="form-group">
                                        <label>Policy Number</label>
                                        <input type="text" name="policyNumber" value={form.policyNumber} onChange={handleChange} required placeholder="e.g. POL-12345678" />
                                    </div>
                                    <div className="form-group">
                                        <label>Total Coverage Amount (₹)</label>
                                        <input type="number" name="coverage" value={form.coverage} onChange={handleChange} required placeholder="e.g. 500000" />
                                    </div>
                                    <div className="form-group">
                                        <label>Valid From</label>
                                        <input type="date" name="startDate" value={form.startDate} onChange={handleChange} required />
                                    </div>
                                    <div className="form-group">
                                        <label>Valid To</label>
                                        <input type="date" name="endDate" value={form.endDate} onChange={handleChange} required />
                                    </div>
                                </div>
                                
                                <div style={{display: 'flex', justifyContent: 'flex-end', gap: '16px', borderTop: '1px solid #e2e8f0', paddingTop: '24px', marginTop: '24px'}}>
                                    {insurance && (
                                        <button type="button" onClick={() => setIsEditing(false)} className="btn-action-secondary" style={{padding: '12px 24px'}}>
                                            Cancel
                                        </button>
                                    )}
                                    <button type="submit" disabled={loading} className="btn-submit" style={{marginTop: 0}}>
                                        {loading ? "Saving..." : "Submit for Verification"}
                                    </button>
                                </div>
                            </form>
                        </div>
                    ) : (
                        !loading && insurance && !isEditing && (
                            <div>
                                <div className="form-section" style={{marginBottom: '24px', padding: '0', overflow: 'hidden'}}>
                                    <div style={{backgroundColor: insurance.status === 'ACTIVE' ? '#F0FDFA' : insurance.status === 'PENDING' ? '#FFFBEB' : '#FEF2F2', padding: '24px 32px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid #e2e8f0'}}>
                                        <div>
                                            <div style={{fontSize: '12px', fontWeight: '600', textTransform: 'uppercase', color: '#64748B', letterSpacing: '0.5px'}}>Active Policy</div>
                                            <h2 style={{margin: '4px 0 0 0', color: '#0f172a', border: 'none', padding: 0}}>{insurance.provider}</h2>
                                        </div>
                                        <div>
                                            <span className={`badge ${insurance.status.toLowerCase()}`}>{insurance.status}</span>
                                        </div>
                                    </div>
                                    
                                    <div style={{padding: '32px'}}>
                                        <div className="form-grid" style={{marginBottom: '32px'}}>
                                            <div>
                                                <label style={{display: 'block', fontSize: '13px', color: '#64748B', fontWeight: '600', marginBottom: '4px', textTransform: 'uppercase'}}>Policy Number</label>
                                                <div style={{fontSize: '18px', color: '#0f172a', fontWeight: '500', fontFamily: 'monospace'}}>{insurance.policyNumber}</div>
                                            </div>
                                            <div>
                                                <label style={{display: 'block', fontSize: '13px', color: '#64748B', fontWeight: '600', marginBottom: '4px', textTransform: 'uppercase'}}>Validity Period</label>
                                                <div style={{fontSize: '16px', color: '#0f172a'}}>{insurance.startDate} <span style={{color: '#64748B', margin: '0 4px'}}>to</span> {insurance.endDate}</div>
                                            </div>
                                        </div>

                                        <div style={{backgroundColor: '#F8FAFC', borderRadius: '8px', padding: '24px', border: '1px solid #e2e8f0'}}>
                                            <label style={{display: 'block', fontSize: '13px', color: '#64748B', fontWeight: '600', marginBottom: '16px', textTransform: 'uppercase'}}>Coverage Utilization</label>
                                            
                                            <div style={{display: 'flex', justifyContent: 'space-between', marginBottom: '8px'}}>
                                                <span style={{fontSize: '14px', color: '#64748B'}}>Utilized: <strong style={{color: '#0f172a'}}>₹{insurance.totalClaimed}</strong></span>
                                                <span style={{fontSize: '14px', color: '#64748B'}}>Total: <strong style={{color: '#0f172a'}}>₹{insurance.coverage}</strong></span>
                                            </div>
                                            
                                            <div style={{height: '8px', backgroundColor: '#e2e8f0', borderRadius: '4px', overflow: 'hidden', marginBottom: '16px'}}>
                                                <div style={{height: '100%', backgroundColor: '#0F766E', width: `${calculateUsagePercentage()}%`, borderRadius: '4px', transition: 'width 0.5s ease-in-out'}}></div>
                                            </div>
                                            
                                            <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center'}}>
                                                <span style={{fontSize: '14px', color: '#64748B'}}>Remaining Balance</span>
                                                <span style={{fontSize: '20px', color: '#166534', fontWeight: '700'}}>₹{insurance.coverage - insurance.totalClaimed}</span>
                                            </div>
                                        </div>
                                    </div>
                                    
                                    <div style={{padding: '20px 32px', backgroundColor: '#F8FAFC', borderTop: '1px solid #e2e8f0', display: 'flex', gap: '16px'}}>
                                        <button onClick={() => setIsEditing(true)} className="btn-action-primary" style={{padding: '10px 20px'}}>Edit Details</button>
                                        <button onClick={handleDelete} className="btn-action-secondary" style={{padding: '10px 20px', color: '#ef4444', borderColor: '#ef4444', backgroundColor: 'transparent'}}>Remove Policy</button>
                                    </div>
                                </div>
                            </div>
                        )
                    )}
                </div>
            </div>
        </div>
    );
};

export default InsuranceDetails;
