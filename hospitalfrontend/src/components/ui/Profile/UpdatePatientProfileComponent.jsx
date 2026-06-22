import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useSelector, useDispatch } from "react-redux";
import { setPatient } from "../../../slice/patientSlice";
import { updatePatientProfile } from "../../../axios/updatePatientProfile";
import "./PatientDashboard.css";
import PatientNavbar from "../Profile/PatientNavbar.jsx";


export const ProfileCompleteComponent = () => {
    const dispatch = useDispatch();
    const patient = useSelector((state) => state.patient);
    const [isComplete, setIsComplete] = useState(patient.isComplete);
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);

    const navigate = useNavigate();

    const [formData, setFormData] = useState({
      firstName : patient.firstName || "",
      lastName : patient.lastName || "",
      phoneNumber : patient.phoneNumber || "",
      address : patient.address || "",
      gender : patient.gender || "",
      dateOfBirth : patient.dateOfBirth || "",
      bloodGroup : patient.bloodGroup || "",
      allergies : patient.allergies || "",
      medicalHistory : patient.medicalHistory || "",
      medications : patient.medications || "",
      surgeries : patient.surgeries || "",
      familyHistory : patient.familyHistory || ""
    })

    const handleOnChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value })
    }

    const handleSubmit = async (e) => {
       try {
         setLoading(true)
         e.preventDefault();
         const response = await updatePatientProfile(formData);
         if(response.status === 200){
             setError("");
             dispatch(setPatient(response.data));
             setIsComplete(true);
             navigate("/home/patient");
         }
         else{
             setError("Failed to update patient profile");
         }
       } catch (error) {
        setError("Failed to update patient profile");
       }
       finally {
         setLoading(false)
       }
    }

    return (
        <div className="dashboard-container">
            <PatientNavbar active="My Profile" />

            {/* Main Content */}
            <div className="main-content">
                <div className="header">
                    <div>
                        <span style={{color: '#64748B', fontSize: '14px'}}>Patient Portal / <b>My Profile</b></span>
                    </div>
                    <div>
                        <button onClick={() => navigate("/logout")} style={{padding: '8px 16px', border: '1px solid #e2e8f0', borderRadius: '6px', background: 'white', cursor: 'pointer'}}>Logout</button>
                    </div>
                </div>

                <div style={{maxWidth: '900px'}}>
                    <div className="welcome-banner" style={{marginBottom: '32px'}}>
                        <h1>Medical Profile</h1>
                        <p>Ensure your personal and medical details are accurate for the best care.</p>
                    </div>

                    {error && <div style={{color: "red", padding: "16px", background: "#fee2e2", borderRadius: "8px", marginBottom: "24px", fontWeight: "500"}}>{error}</div>}
                    {loading && !error && <div style={{padding: '40px', textAlign: 'center', fontSize: '18px', color: '#0F766E', fontWeight: '600'}}>Saving Profile Updates...</div>}

                    {!loading && !error && (
                        <form onSubmit={handleSubmit} className="form-section">
                            <h2>Personal Information</h2>
                            <div className="form-grid" style={{marginBottom: '40px'}}>
                                <div className="form-group">
                                    <label>First Name</label>
                                    <input name="firstName" type="text" placeholder="e.g. John" value={formData.firstName} onChange={handleOnChange} required />
                                </div>
                                <div className="form-group">
                                    <label>Last Name</label>
                                    <input name="lastName" type="text" placeholder="e.g. Doe" value={formData.lastName} onChange={handleOnChange} required />
                                </div>
                                <div className="form-group">
                                    <label>Phone Number</label>
                                    <input name="phoneNumber" type="number" placeholder="e.g. 9876543210" value={formData.phoneNumber} onChange={handleOnChange} required />
                                </div>
                                <div className="form-group">
                                    <label>Date of Birth</label>
                                    <input name="dateOfBirth" type="date" value={formData.dateOfBirth} onChange={handleOnChange} />
                                </div>
                                <div className="form-group">
                                    <label>Gender</label>
                                    <select name="gender" value={formData.gender} onChange={handleOnChange}>
                                        <option value="">Select Gender</option>
                                        <option value="MALE">Male</option>
                                        <option value="FEMALE">Female</option>
                                        <option value="OTHER">Other</option>
                                    </select>
                                </div>
                                <div className="form-group">
                                    <label>Blood Group</label>
                                    <select name="bloodGroup" value={formData.bloodGroup} onChange={handleOnChange}>
                                        <option value="">Select Blood Group</option>
                                        <option value="A_POSITIVE">A+</option>
                                        <option value="A_NEGATIVE">A-</option>
                                        <option value="B_POSITIVE">B+</option>
                                        <option value="B_NEGATIVE">B-</option>
                                        <option value="AB_POSITIVE">AB+</option>
                                        <option value="AB_NEGATIVE">AB-</option>
                                        <option value="O_POSITIVE">O+</option>
                                        <option value="O_NEGATIVE">O-</option>
                                    </select>
                                </div>
                                <div className="form-group full-width">
                                    <label>Address</label>
                                    <input name="address" type="text" placeholder="Full residential address" value={formData.address} onChange={handleOnChange} />
                                </div>
                            </div>

                            <h2>Clinical History</h2>
                            <div className="form-grid">
                                <div className="form-group full-width">
                                    <label>Known Allergies</label>
                                    <input name="allergies" type="text" placeholder="e.g. Penicillin, Peanuts (or leave blank if none)" value={formData.allergies} onChange={handleOnChange} />
                                </div>
                                <div className="form-group full-width">
                                    <label>General Medical History</label>
                                    <textarea name="medicalHistory" placeholder="List any chronic conditions or past illnesses" value={formData.medicalHistory} onChange={handleOnChange} />
                                </div>
                                <div className="form-group full-width">
                                    <label>Current Medications</label>
                                    <textarea name="medications" placeholder="List all current prescriptions or over-the-counter drugs" value={formData.medications} onChange={handleOnChange} />
                                </div>
                                <div className="form-group full-width">
                                    <label>Past Surgeries</label>
                                    <input name="surgeries" type="text" placeholder="e.g. Appendectomy (2018)" value={formData.surgeries} onChange={handleOnChange} />
                                </div>
                                <div className="form-group full-width">
                                    <label>Family Medical History</label>
                                    <input name="familyHistory" type="text" placeholder="e.g. History of Diabetes" value={formData.familyHistory} onChange={handleOnChange} />
                                </div>
                            </div>

                            <div style={{display: 'flex', justifyContent: 'flex-end', borderTop: '1px solid #e2e8f0', paddingTop: '24px', marginTop: '24px'}}>
                                <button type="button" onClick={() => navigate("/home/patient")} style={{padding: '14px 28px', border: '1px solid #0F766E', color: '#0F766E', backgroundColor: 'transparent', borderRadius: '8px', cursor: 'pointer', fontSize: '16px', fontWeight: '600', marginRight: '16px'}}>Cancel</button>
                                <button type="submit" className="btn-submit" style={{marginTop: 0}}>Save Profile</button>
                            </div>
                        </form>
                    )}
                </div>
            </div>
        </div>
    )
}

export default ProfileCompleteComponent;