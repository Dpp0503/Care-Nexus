import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import patientGetMyBills from "../../../axios/Bills/patientGetMyBills";
import patientGetBillByStatus from "../../../axios/Bills/patientGetBillByStatus";
import patientPayBillInsurance from "../../../axios/Bills/patientPayBillInsurance";
import "../Profile/PatientDashboard.css";
import PatientNavbar from "../Profile/PatientNavbar.jsx";


export const PatientBills = () => {
    const [bills, setBills] = useState([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");
    const [filter, setFilter] = useState("ALL");
    const navigate = useNavigate();

    const fetchBills = async () => {
        try {
            setLoading(true);
            setError("");
            let res;
            if (filter === "ALL") {
                res = await patientGetMyBills();
            } else {
                res = await patientGetBillByStatus(filter);
            }
            setBills(res.data);
        } catch (err) {
            setError(err.response?.data?.message || err.message || "Failed to fetch bills");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchBills();
    }, [filter]);

    const handleFilterChange = (e) => {
        setFilter(e.target.value);
    };

    return (
        <div className="dashboard-container">
            <PatientNavbar active="Bills & Payments" />

            {/* Main Content */}
            <div className="main-content">
                <div className="header">
                    <div>
                        <span style={{color: '#64748B', fontSize: '14px'}}>Patient Portal / <b>Bills & Payments</b></span>
                    </div>
                    <div>
                        <button onClick={() => navigate("/logout")} style={{padding: '8px 16px', border: '1px solid #e2e8f0', borderRadius: '6px', background: 'white', cursor: 'pointer'}}>Logout</button>
                    </div>
                </div>

                <div className="workspace-content" style={{display: 'block'}}>
                    <div className="workspace-table-section" style={{marginTop: 0}}>
                        <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px'}}>
                            <h2 style={{margin: 0}}>My Billing History</h2>
                            
                            <div style={{display: 'flex', alignItems: 'center', gap: '12px'}}>
                                <label style={{fontSize: '14px', color: '#64748B', fontWeight: '500'}}>Filter:</label>
                                <select 
                                    value={filter} 
                                    onChange={handleFilterChange} 
                                    style={{padding: '8px 16px', borderRadius: '6px', border: '1px solid #cbd5e1', backgroundColor: '#fff', fontSize: '14px', color: '#0f172a', outline: 'none', cursor: 'pointer'}}
                                >
                                    <option value="ALL">All Bills</option>
                                    <option value="PENDING">Pending</option>
                                    <option value="PAID">Paid (Online)</option>
                                    <option value="PAID_BY_CASH">Paid (Cash)</option>
                                    <option value="PAYMENT_INSURANCE">Paid (Insurance)</option>
                                    <option value="OVERDUE">Overdue</option>
                                </select>
                            </div>
                        </div>

                        {error && <div style={{ color: "red", padding: "16px", backgroundColor: "#FEE2E2", borderRadius: "8px", marginBottom: "16px" }}>{error}</div>}
                        {loading && <div className="loading-overlay" style={{height: '100px'}}>Loading bills...</div>}
                        
                        {!loading && !error && bills.length === 0 ? (
                            <div className="empty-state">
                                <h3 style={{ color: "#0f172a", margin: "0 0 8px 0" }}>No Bills Found</h3>
                                <p style={{ margin: 0 }}>There are no bills matching your selected filter.</p>
                            </div>
                        ) : (
                            !loading && !error && (
                                <table className="workspace-data-table">
                                    <thead>
                                        <tr>
                                            <th>Bill ID</th>
                                            <th>Appointment ID</th>
                                            <th>Amount</th>
                                            <th>Status</th>
                                            <th>Actions</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {bills.map((bill) => (
                                            <tr key={bill.id}>
                                                <td style={{fontWeight: '500', color: '#0f172a'}}>#{bill.id}</td>
                                                <td style={{color: '#64748B'}}>Appt #{bill.appointment}</td>
                                                <td style={{fontWeight: '600', color: '#0f172a'}}>₹{bill.amount}</td>
                                                <td>
                                                    <span className={`badge ${bill.status.toLowerCase()}`}>
                                                        {bill.status.replace(/_/g, " ")}
                                                    </span>
                                                </td>
                                                <td>
                                                    {(bill.status === "PENDING" || bill.status === "OVERDUE") ? (
                                                        <div style={{ display: "flex", gap: "8px" }}>
                                                            <button 
                                                                className="btn-action-primary" 
                                                                onClick={() => navigate(`/patient/pay-bill/${bill.id}`)}
                                                            >
                                                                Pay Online
                                                            </button>
                                                            <button 
                                                                className="btn-action-secondary"
                                                                onClick={async () => {
                                                                    try {
                                                                        const res = await patientPayBillInsurance(bill.id);
                                                                        if(res.status === 200){
                                                                            alert("Paid successfully using Insurance!");
                                                                            fetchBills();
                                                                        }
                                                                    } catch (err) {
                                                                        alert(err.response?.data?.message || "Failed to pay with insurance.");
                                                                    }
                                                                }}
                                                            >
                                                                Use Insurance
                                                            </button>
                                                        </div>
                                                    ) : (
                                                        <span style={{ color: "#64748B", fontWeight: '500', fontSize: '14px' }}>Settled</span>
                                                    )}
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            )
                        )}
                    </div>
                </div>
            </div>
        </div>
    )
}

export default PatientBills;
