import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useSelector, useDispatch } from 'react-redux';
import { unsetPatient } from '../../../slice/patientSlice.js';
import deletePatient from '../../../axios/Patient/deletePatient.js';
import '../Profile/PatientDashboard.css';

const PatientNavbar = ({ active }) => {
    const navigate = useNavigate();
    const dispatch = useDispatch();
    const patient = useSelector((state) => state.patient);
    const [isMenuOpen, setIsMenuOpen] = useState(false);

    const handleDeleteProfile = async () => {
        if(!window.confirm("Are you sure you want to delete your profile?")) return;
        try {
            const result = await deletePatient(patient.id);
            if(result.status === 200) {
                dispatch(unsetPatient());
                navigate("/logout");
            } else {
                alert(result.data || "Failed to delete patient profile");
            }
        } catch (error) {
            alert(error.data || "Failed to delete patient profile");
        }
    }

    return (
        <div className="sidebar">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', width: '100%' }}>
                <div className="sidebar-title">CareNexus</div>
                <button 
                    className="mobile-menu-btn" 
                    onClick={() => setIsMenuOpen(!isMenuOpen)}
                >
                    ☰
                </button>
            </div>
            <ul className={`sidebar-menu ${isMenuOpen ? 'open' : ''}`}>
                <li className={active === "Dashboard" ? "active" : ""} onClick={() => navigate("/home/patient")}>Dashboard</li>
                <li className={active === "Appointments" ? "active" : ""} onClick={() => navigate("/patient/appointments")}>Appointments</li>
                <li className={active === "Bills & Payments" ? "active" : ""} onClick={() => navigate("/patient/my-bills")}>Bills & Payments</li>
                <li className={active === "Insurance" ? "active" : ""} onClick={() => navigate("/patient/insurance")}>Insurance</li>
                <li className={active === "Departments" ? "active" : ""} onClick={() => navigate("/departments")}>Departments</li>
                <li className={active === "My Profile" ? "active" : ""} onClick={() => navigate("/update-patient-profile")}>My Profile</li>
                <li className={active === "Request Role" ? "active" : ""} onClick={() => navigate("/patient/request-role")}>Request Role</li>
            </ul>
            <div className={`sidebar-footer ${isMenuOpen ? 'open' : ''}`}>
                <button onClick={handleDeleteProfile}>Delete Account</button>
            </div>
        </div>
    );
};

export default PatientNavbar;
