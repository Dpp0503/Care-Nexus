import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import updateDoctorProfile from "../../../axios/Doctor/updateDoctorProfile";
import { useNavigate } from "react-router-dom";
import { setDoctor } from "../../../slice/doctorSlice";
import "../Prescription/DoctorWorkspace.css";
import DoctorNavbar from "../Doctor/DoctorNavbar.jsx";


export const UpdateDoctorProfile = () => {
    const navigate = useNavigate();
    const doctor = useSelector((state) => state.doctor);
    const [isComplete, setIsComplete] = useState(doctor.isComplete);
    const departments = useSelector((state) => state.doctor.departments);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");
    const dispatch = useDispatch();
    
    const [formData, setFormData] = useState({
        name: doctor.name || "",
        specialization: doctor.specialization || "",
        qualification: doctor.qualification || "",
        consultationFee: doctor.consultationFee || "",
    });

    const handleOnChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value })
    }

    const handleSubmit = async (e) => {
        try{
            setLoading(true);
            e.preventDefault();
            setError("")
            const response = await updateDoctorProfile(formData);
            if(response.status===200)
            {
                dispatch(setDoctor(response.data))
                setIsComplete(true)
                navigate("/home/doctor");
            }
            else
            {
                setError(response.message);
            }
        }
        catch(err)
        {
            setError(err.message);
        }
        finally
        {
            setLoading(false);
        }
    }

    return(
        <div className="workspace-container">
            <DoctorNavbar active="My Profile" />

            <div className="workspace-main" style={{overflowY: 'auto'}}>
                <div className="workspace-header">
                    <div className="workspace-header-info">
                        <h1>Doctor Portal</h1>
                        <p>Update Professional Profile</p>
                    </div>
                    <div>
                        <button onClick={() => navigate("/logout")} style={{padding: '8px 16px', border: '1px solid #e2e8f0', borderRadius: '6px', background: 'white', cursor: 'pointer'}}>Logout</button>
                    </div>
                </div>

                <div className="workspace-content" style={{padding: '40px', display: 'block'}}>
                    {loading && !error && <div className="loading-overlay" style={{height: '100px'}}>Saving changes...</div>}
                    {error && <div style={{ color: "red", padding: "16px", backgroundColor: "#FEE2E2", borderRadius: "8px", marginBottom: "24px", fontWeight: "500" }}>{error}</div>}
                    
                    {!loading && (
                        <div className="workspace-table-section" style={{marginTop: 0, maxWidth: '800px'}}>
                            <h2 style={{fontSize: '24px', marginBottom: '8px', color: '#0f172a'}}>Professional Details</h2>
                            <p style={{color: '#64748B', marginBottom: '32px'}}>Keep your clinical profile up to date for patients and administrators.</p>
                            
                            <form onSubmit={handleSubmit}>
                                <div className="form-grid">
                                    <div className="form-group full-width">
                                        <label>Full Name</label>
                                        <input type="text" name="name" value={formData.name} onChange={handleOnChange} placeholder="e.g. John Doe" required />
                                    </div>
                                    
                                    <div className="form-group">
                                        <label>Specialization</label>
                                        <input type="text" name="specialization" value={formData.specialization} onChange={handleOnChange} placeholder="e.g. Cardiology" required />
                                    </div>
                                    
                                    <div className="form-group">
                                        <label>Qualification</label>
                                        <input type="text" name="qualification" value={formData.qualification} onChange={handleOnChange} placeholder="e.g. MBBS, MD" required />
                                    </div>
                                    
                                    <div className="form-group">
                                        <label>Consultation Fee (₹)</label>
                                        <input type="number" name="consultationFee" value={formData.consultationFee} onChange={handleOnChange} placeholder="e.g. 500" required />
                                    </div>
                                    
                                    <div className="form-group">
                                        <label>Assigned Departments</label>
                                        {departments && departments.length > 0 ? (
                                            <input type="text" readOnly value={departments.map(dept => dept.name).join(", ")} />
                                        ) : (
                                            <input type="text" readOnly value="No Departments Assigned" />
                                        )}
                                        <span style={{fontSize: '12px', color: '#64748B', marginTop: '4px'}}>Departments can only be modified by Administrators.</span>
                                    </div>
                                </div>
                                
                                <div style={{display: 'flex', justifyContent: 'flex-end', marginTop: '32px', borderTop: '1px solid #e2e8f0', paddingTop: '24px'}}>
                                    <button type="button" onClick={() => navigate("/home/doctor")} className="btn-action-secondary" style={{padding: '14px 28px'}}>Cancel</button>
                                    <button type="submit" className="btn-submit" style={{marginTop: 0, marginRight: 0}}>Save Changes</button>
                                </div>
                            </form>
                        </div>
                    )}
                </div>
            </div>
        </div>
    )
}

export default UpdateDoctorProfile;