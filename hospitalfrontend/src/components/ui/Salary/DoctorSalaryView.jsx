import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import getDoctorSalary from "../../../axios/Salary/getDoctorSalary";
import "../Prescription/DoctorWorkspace.css";
import DoctorNavbar from "../Doctor/DoctorNavbar.jsx";


const DoctorSalaryView = () => {
    const navigate = useNavigate();
    const [salary, setSalary] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        const fetchSalary = async () => {
            try {
                const res = await getDoctorSalary();
                setSalary(res);
            } catch (err) {
                const errorData = err.response?.data;
                const errorMsg = typeof errorData === 'string' ? errorData : (errorData?.message || err.message || "");
                
                if (errorMsg.includes("No salary found")) {
                    setSalary(null);
                } else {
                    setError(errorMsg);
                }
            } finally {
                setLoading(false);
            }
        };
        fetchSalary();
    }, []);

    return (
        <div className="workspace-container">
            <DoctorNavbar active="My Salary" />

            <div className="workspace-main" style={{overflowY: 'auto'}}>
                <div className="workspace-header">
                    <div className="workspace-header-info">
                        <h1>Doctor Portal</h1>
                        <p>Salary Contract</p>
                    </div>
                    <div>
                        <button onClick={() => navigate("/logout")} style={{padding: '8px 16px', border: '1px solid #e2e8f0', borderRadius: '6px', background: 'white', cursor: 'pointer'}}>Logout</button>
                    </div>
                </div>

                <div className="workspace-content" style={{padding: '40px', display: 'block'}}>
                    {loading && <div className="loading-overlay" style={{height: '100px'}}>Loading salary details...</div>}
                    {error && <div style={{ color: "red", padding: "20px" }}>Error: {error}</div>}

                    {!loading && !error && !salary ? (
                        <div className="empty-state">
                            <h3 style={{ color: "#0f172a", margin: "0 0 8px 0" }}>No Salary Record Found</h3>
                            <p style={{ margin: 0 }}>Your salary has not been configured yet. Please contact the administrator.</p>
                        </div>
                    ) : (
                        !loading && !error && salary && (
                            <div className="workspace-table-section" style={{marginTop: 0, maxWidth: '600px'}}>
                                <h2>My Salary Contract</h2>
                                <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "15px", borderBottom: "1px solid #e2e8f0", paddingBottom: "15px", marginTop: "24px" }}>
                                    <span style={{ color: "#64748B", fontWeight: "600", fontSize: '16px' }}>Amount:</span>
                                    <span style={{ fontSize: "1.2em", fontWeight: "bold", color: "#166534" }}>₹{salary.salary}</span>
                                </div>
                                
                                <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "15px", borderBottom: "1px solid #e2e8f0", paddingBottom: "15px" }}>
                                    <span style={{ color: "#64748B", fontWeight: "600", fontSize: '16px' }}>Billing Cycle:</span>
                                    <span style={{fontSize: '16px', color: '#0f172a'}}>{salary.startDate} to {salary.endDate}</span>
                                </div>

                                <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "15px", borderBottom: "1px solid #e2e8f0", paddingBottom: "15px" }}>
                                    <span style={{ color: "#64748B", fontWeight: "600", fontSize: '16px' }}>Status:</span>
                                    <span className={`badge ${salary.status === 'PAID' ? 'paid' : 'pending'}`}>
                                        {salary.status}
                                    </span>
                                </div>

                                {salary.transactionId && (
                                    <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "10px" }}>
                                        <span style={{ color: "#64748B", fontWeight: "600", fontSize: '16px' }}>Transaction Ref:</span>
                                        <span style={{ fontFamily: "monospace", color: "#0f172a", backgroundColor: '#f1f5f9', padding: '4px 8px', borderRadius: '4px' }}>{salary.transactionId}</span>
                                    </div>
                                )}
                            </div>
                        )
                    )}
                </div>
            </div>
        </div>
    );
};

export default DoctorSalaryView;
