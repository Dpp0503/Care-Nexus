import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import getAllDoctors from "../../../axios/Admin/getAllDoctors";
import getAllSalaries from "../../../axios/Salary/getAllSalaries";
import paySalary from "../../../axios/Salary/paySalary";
import SetSalaryModal from "./SetSalaryModal";
import "../Admin/AdminCommandCenter.css";
import AdminNavbar from "../Admin/AdminNavbar.jsx";


const AdminSalaryList = () => {
    const [doctors, setDoctors] = useState([]);
    const [salaries, setSalaries] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [modalOpen, setModalOpen] = useState(false);
    const [selectedDoctor, setSelectedDoctor] = useState(null);
    const [selectedSalary, setSelectedSalary] = useState(null);
    const navigate = useNavigate();

    const fetchData = async () => {
        try {
            setLoading(true);
            const [docsRes, salsRes] = await Promise.all([
                getAllDoctors(),
                getAllSalaries()
            ]);
            setDoctors(docsRes.data || []);
            setSalaries(salsRes || []);
        } catch (err) {
            const errorData = err.response?.data;
            const errorMsg = typeof errorData === 'string' ? errorData : (errorData?.message || err.message || "An error occurred");
            setError(errorMsg);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchData();
    }, []);

    const handleSetSalary = (doctor, salary) => {
        setSelectedDoctor(doctor);
        setSelectedSalary(salary);
        setModalOpen(true);
    };

    const handlePay = async (doctorId) => {
        if (!window.confirm("Are you sure you want to mark this salary as PAID?")) return;
        try {
            await paySalary(doctorId);
            fetchData();
        } catch (err) {
            const errorData = err.response?.data;
            const errorMsg = typeof errorData === 'string' ? errorData : (errorData?.message || err.message || "An error occurred");
            alert("Error paying salary: " + errorMsg);
        }
    };

    const getSalaryForDoctor = (doctorId) => {
        return salaries.find(s => s.doctorId === doctorId);
    };

    return (
        <div className="admin-dashboard-container">
            <AdminNavbar active="Salaries" />

            <div className="admin-main">
                <div className="admin-header">
                    <div>
                        <span style={{color: '#64748B', fontSize: '14px'}}>Admin Portal / <b>Salaries</b></span>
                    </div>
                    <div>
                        <button onClick={() => navigate("/logout")} style={{padding: '8px 16px', border: '1px solid #e2e8f0', borderRadius: '6px', background: 'white', cursor: 'pointer'}}>Logout</button>
                    </div>
                </div>

                <div className="admin-table-section">
                    <h2>Doctor Salaries</h2>
                    {loading && <div>Loading salaries...</div>}
                    {error && <div style={{ color: "red" }}>Error: {error}</div>}
                    
                    {!loading && !error && doctors.length === 0 ? (
                        <div className="empty-state">No doctors found.</div>
                    ) : (
                        !loading && !error && (
                            <table className="admin-data-table">
                                <thead>
                                    <tr>
                                        <th>Doctor ID</th>
                                        <th>Name</th>
                                        <th>Specialization</th>
                                        <th>Amount (₹)</th>
                                        <th>Status</th>
                                        <th>Billing Cycle</th>
                                        <th>Actions</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {doctors.map(doctor => {
                                        const salary = getSalaryForDoctor(doctor.id);
                                        return (
                                            <tr key={doctor.id}>
                                                <td>{doctor.id}</td>
                                                <td>{doctor.name}</td>
                                                <td>{doctor.specialization}</td>
                                                <td style={{ fontWeight: "bold" }}>
                                                    {salary ? `₹${salary.salary}` : <span style={{ color: "#94a3b8" }}>Not Set</span>}
                                                </td>
                                                <td>
                                                    {salary ? (
                                                        <span className={`badge ${salary.status === 'PAID' ? 'paid' : 'pending'}`}>
                                                            {salary.status}
                                                        </span>
                                                    ) : <span style={{color: '#64748B'}}>-</span>}
                                                </td>
                                                <td>
                                                    {salary ? `${salary.startDate} to ${salary.endDate}` : "-"}
                                                </td>
                                                <td>
                                                    <div style={{ display: 'flex', gap: '12px' }}>
                                                        <button 
                                                            onClick={() => handleSetSalary(doctor, salary)}
                                                            className="btn-approve"
                                                            style={{ backgroundColor: "white", color: "#0F766E", border: "1px solid #0F766E", margin: 0 }}
                                                        >
                                                            {salary ? "Update" : "Set Salary"}
                                                        </button>
                                                        {salary && (salary.status === "PENDING" || salary.status === "UNPAID") && (
                                                            <button 
                                                                onClick={() => handlePay(doctor.id)}
                                                                className="btn-approve"
                                                                style={{ margin: 0 }}
                                                            >
                                                                Pay Now
                                                            </button>
                                                        )}
                                                    </div>
                                                </td>
                                            </tr>
                                        );
                                    })}
                                </tbody>
                            </table>
                        )
                    )}

                    {modalOpen && (
                        <SetSalaryModal 
                            doctor={selectedDoctor} 
                            currentSalary={selectedSalary}
                            onClose={() => setModalOpen(false)} 
                            onSuccess={() => {
                                setModalOpen(false);
                                fetchData();
                            }} 
                        />
                    )}
                </div>
            </div>
        </div>
    );
};

export default AdminSalaryList;
