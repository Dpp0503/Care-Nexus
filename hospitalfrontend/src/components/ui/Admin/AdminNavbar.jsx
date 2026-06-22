import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import './AdminCommandCenter.css';

const AdminNavbar = ({ active }) => {
    const navigate = useNavigate();
    const [isMenuOpen, setIsMenuOpen] = useState(false);

    return (
        <div className="admin-sidebar">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', width: '100%' }}>
                <div className="admin-sidebar-title">CareNexus Admin</div>
                <button 
                    className="mobile-menu-btn" 
                    onClick={() => setIsMenuOpen(!isMenuOpen)}
                >
                    ☰
                </button>
            </div>
            <ul className={`admin-menu ${isMenuOpen ? 'open' : ''}`}>
                <li className={active === "Command Center" ? "active" : ""} onClick={() => navigate("/home/admin")}>Command Center</li>
                <li className={active === "Patients" ? "active" : ""} onClick={() => navigate("/admin/patient-list")}>Patients</li>
                <li className={active === "Doctors" ? "active" : ""} onClick={() => navigate("/admin/doctor-list")}>Doctors</li>
                <li className={active === "Departments" ? "active" : ""} onClick={() => navigate("/departments")}>Departments</li>
                <li className={active === "Role Requests" ? "active" : ""} onClick={() => navigate("/admin/role-requests")}>Role Requests</li>
                <li className={active === "Insurances" ? "active" : ""} onClick={() => navigate("/admin/insurance-requests")}>Insurances</li>
                <li className={active === "Salaries" ? "active" : ""} onClick={() => navigate("/admin/salaries")}>Salaries</li>
            </ul>
        </div>
    );
};

export default AdminNavbar;
