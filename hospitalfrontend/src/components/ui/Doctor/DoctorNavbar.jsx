import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useDispatch } from "react-redux";
import deleteDoctorProfile from '../../../axios/Doctor/deleteDoctorProfile';
import { unsetDoctor } from '../../../slice/doctorSlice';
import '../Prescription/DoctorWorkspace.css';

const DoctorNavbar = ({ active }) => {
    const navigate = useNavigate();
    const dispatch = useDispatch();
    const [isMenuOpen, setIsMenuOpen] = useState(false);

    const deleteProfile = async() => {
        if(!window.confirm("Are you sure you want to delete your profile?")) return;
        try {
            const result = await deleteDoctorProfile();
            if(result.status===200) {
                dispatch(unsetDoctor());
                navigate("/logout");
            } else {
                alert(result.data || "Failed to delete doctor profile");
            }
        } catch(e) {
            alert(e.response?.data || e.message || "Something went wrong");
        }
    };

    return (
        <div className="workspace-sidebar">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', width: '100%' }}>
                <div className="workspace-sidebar-title">CareNexus</div>
                <button 
                    className="mobile-menu-btn" 
                    onClick={() => setIsMenuOpen(!isMenuOpen)}
                >
                    ☰
                </button>
            </div>
            <ul className={`workspace-menu ${isMenuOpen ? 'open' : ''}`}>
                <li className={active === "Dashboard" ? "active" : ""} onClick={() => navigate("/home/doctor")}>Dashboard</li>
                <li className={active === "Appointments" ? "active" : ""} onClick={() => navigate("/doctor/appointments")}>Appointments</li>
                <li className={active === "Departments" ? "active" : ""} onClick={() => navigate("/doctor/departments")}>Departments</li>
                <li className={active === "My Profile" ? "active" : ""} onClick={() => navigate("/update-doctor-profile")}>My Profile</li>
                <li className={active === "Salary" ? "active" : ""} onClick={() => navigate("/doctor/salary")}>Salary</li>
            </ul>
            <div className={`workspace-menu ${isMenuOpen ? 'open' : ''}`} style={{ flex: 0, marginLeft: 'auto' }}>
                <button onClick={deleteProfile} style={{ padding: '8px 16px', backgroundColor: 'transparent', color: '#ef4444', border: '1px solid #ef4444', borderRadius: '8px', fontSize: '15px', fontWeight: '600', cursor: 'pointer' }}>Delete Account</button>
            </div>
        </div>
    );
};

export default DoctorNavbar;
