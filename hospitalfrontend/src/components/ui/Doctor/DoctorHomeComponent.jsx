import { useState, useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import getDoctorProfile from "../../../axios/Doctor/getDoctorProfile";
import { setDoctor, unsetDoctor } from "../../../slice/doctorSlice";
import { useNavigate } from "react-router-dom";
import deleteDoctorProfile from "../../../axios/Doctor/deleteDoctorProfile";
import "../Prescription/DoctorWorkspace.css";
import DoctorNavbar from "./DoctorNavbar.jsx";

export const DoctorHomeComponent = () => {
    const navigate = useNavigate();
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState("");
    const dispatch = useDispatch();
    const doctor = useSelector((state) => state.doctor);

    const fetchDoctorProfile = async ()=> {
        try {
            setIsLoading(true);
            setError("");
            const response = await getDoctorProfile();
            const result = response.data;
            if(result.name == null || result.id == null || result.specialization == null || result.qualification == null || result.consultationFee == null) {
                setError("Doctor profile not found");
                navigate("/update-doctor-profile");
            } else {
                dispatch(setDoctor(result));
            }
        } catch(e) {
            setError(e.response?.data || e.message || "Something went wrong");
        } finally {
            setIsLoading(false);
        }
    };

    const deleteProfile = async() => {
        if(!window.confirm("Are you sure you want to delete your profile?")) return;
        try {
            setIsLoading(true);
            setError("");
            const result = await deleteDoctorProfile();
            if(result.status===200) {
                dispatch(unsetDoctor());
                navigate("/logout");
            } else {
                setError(result.data || "Failed to delete doctor profile");
            }
        } catch(e) {
            setError(e.response?.data || e.message || "Something went wrong");
        } finally {
            setIsLoading(false)
        }
    };

    useEffect(()=> {
        fetchDoctorProfile();
    }, []);

    return (
        <div className="workspace-container">
            <DoctorNavbar active="Dashboard" />

            <div className="workspace-main" style={{overflowY: 'auto'}}>
                <div className="workspace-header">
                    <div className="workspace-header-info">
                        <h1>Doctor Portal</h1>
                        <p>Dashboard</p>
                    </div>
                    <div>
                        <span style={{marginRight: '20px', fontWeight: 'bold'}}>{doctor.name || "Loading..."}</span>
                        <button onClick={() => navigate("/logout")} style={{padding: '8px 16px', border: '1px solid #e2e8f0', borderRadius: '6px', background: 'white', cursor: 'pointer'}}>Logout</button>
                    </div>
                </div>

                <div className="workspace-content" style={{padding: '40px', display: 'block'}}>
                    <div style={{marginBottom: '40px'}}>
                        <h1 style={{fontSize: '32px', margin: '0 0 8px 0', color: '#0f172a'}}>Welcome, Dr. {doctor.name}</h1>
                        <p style={{fontSize: '18px', color: '#64748B', margin: '0'}}>Here is your clinical summary.</p>
                    </div>

                    {error && <p style={{color: "red"}}>{error}</p>}
                    {isLoading ? (
                        <div className="loading-overlay">Loading profile...</div>
                    ) : (
                        <div style={{display: 'flex', gap: '24px'}}>
                            <div className="workspace-table-section" style={{marginTop: '0', flex: 1}}>
                                <h2>Professional Profile</h2>
                                <div className="patient-info-block">
                                    <label>Specialization</label>
                                    <p>{doctor.specialization}</p>
                                </div>
                                <div className="patient-info-block">
                                    <label>Experience</label>
                                    <p>{doctor.experience} years</p>
                                </div>
                                <div className="patient-info-block">
                                    <label>Qualification</label>
                                    <p>{doctor.qualification}</p>
                                </div>
                                <div className="patient-info-block">
                                    <label>Departments</label>
                                    <p>{doctor.departments && doctor.departments.length > 0 ? doctor.departments.map((dept)=> dept.name).join(", ") : "None"}</p>
                                </div>
                                <div className="patient-info-block">
                                    <label>Consultation Fee</label>
                                    <p>₹{doctor.consultationFee}</p>
                                </div>
                                <button className="btn-action-primary" onClick={()=>navigate("/update-doctor-profile")}>Update Profile</button>
                            </div>

                            <div className="workspace-table-section" style={{marginTop: '0', flex: 1}}>
                                <h2>Quick Actions</h2>
                                <div style={{display: 'flex', flexDirection: 'column', gap: '16px'}}>
                                    <button className="btn-action-secondary" style={{padding: '16px', textAlign: 'left', display: 'block'}} onClick={()=>navigate("/doctor/appointments")}>
                                        <div style={{fontSize: '16px', fontWeight: 'bold', marginBottom: '4px'}}>View Appointments</div>
                                        <div style={{fontSize: '14px', color: '#64748B'}}>Manage your daily schedule and prescriptions</div>
                                    </button>
                                    <button className="btn-action-secondary" style={{padding: '16px', textAlign: 'left', display: 'block'}} onClick={()=>navigate("/doctor/salary")}>
                                        <div style={{fontSize: '16px', fontWeight: 'bold', marginBottom: '4px'}}>My Salary Contract</div>
                                        <div style={{fontSize: '14px', color: '#64748B'}}>View your compensation and billing cycle</div>
                                    </button>
                                </div>
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </div>
    )
}

export default DoctorHomeComponent;