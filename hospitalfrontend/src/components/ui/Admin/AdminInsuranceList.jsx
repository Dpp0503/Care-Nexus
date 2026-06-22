import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { getAllInsurances } from '../../../axios/Insurance/getAllInsurances';
import { adminUpdateInsurance } from '../../../axios/Insurance/adminUpdateInsurance';
import "./AdminCommandCenter.css";
import AdminNavbar from "../Admin/AdminNavbar.jsx";


const AdminInsuranceList = () => {
    const [insurances, setInsurances] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const navigate = useNavigate();

    const fetchInsurances = async () => {
        try {
            setLoading(true);
            const res = await getAllInsurances();
            if (res.data) {
                const sorted = res.data.sort((a, b) => {
                    if (a.status === 'PENDING' && b.status !== 'PENDING') return -1;
                    if (a.status !== 'PENDING' && b.status === 'PENDING') return 1;
                    return 0;
                });
                setInsurances(sorted);
            }
        } catch (err) {
            setError("Failed to fetch insurances");
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchInsurances();
    }, []);

    const handleUpdateStatus = async (insurance, newStatus) => {        
        try {
            const payload = {
                patientId: insurance.patientId,
                policyNumber: insurance.policyNumber,
                provider: insurance.provider,
                coverage: insurance.coverage,
                startDate: insurance.startDate,
                endDate: insurance.endDate,
                status: newStatus
            };
            
            await adminUpdateInsurance(insurance.id, payload);
            fetchInsurances();
        } catch (err) {
            alert("Failed to update status");
            console.error(err);
        }
    };

    return (
        <div className="admin-dashboard-container">
            <AdminNavbar active="Insurances" />

            <div className="admin-main">
                <div className="admin-header">
                    <div>
                        <span style={{color: '#64748B', fontSize: '14px'}}>Admin Portal / <b>Insurances</b></span>
                    </div>
                    <div>
                        <button onClick={() => navigate("/logout")} style={{padding: '8px 16px', border: '1px solid #e2e8f0', borderRadius: '6px', background: 'white', cursor: 'pointer'}}>Logout</button>
                    </div>
                </div>

                <div className="admin-table-section">
                    <h2>Insurance Verification Requests</h2>
                    {loading && <div>Loading Insurance Requests...</div>}
                    {error && <p style={{ color: "red" }}>{error}</p>}
                    
                    {!loading && insurances.length === 0 ? (
                        <div className="empty-state">No insurance records found.</div>
                    ) : (
                        !loading && (
                            <table className="admin-data-table">
                                <thead>
                                    <tr>
                                        <th>Patient</th>
                                        <th>Provider</th>
                                        <th>Policy No.</th>
                                        <th>Coverage</th>
                                        <th>Status</th>
                                        <th>Actions</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {insurances.map(ins => (
                                        <tr key={ins.id}>
                                            <td>
                                                <strong>{ins.patientName}</strong> <br />
                                                <small style={{ color: "#64748B" }}>{ins.patientEmail}</small>
                                            </td>
                                            <td>{ins.provider}</td>
                                            <td>{ins.policyNumber}</td>
                                            <td>₹{ins.coverage}</td>
                                            <td>
                                                <span className={`badge ${ins.status === 'ACTIVE' ? 'active' : ins.status === 'REJECTED' ? 'rejected' : 'pending'}`}>
                                                    {ins.status}
                                                </span>
                                            </td>
                                            <td>
                                                {ins.status === 'PENDING' && (
                                                    <>
                                                        <button className="btn-approve" onClick={() => handleUpdateStatus(ins, 'ACTIVE')}>Approve</button>
                                                        <button className="btn-reject" onClick={() => handleUpdateStatus(ins, 'REJECTED')}>Reject</button>
                                                    </>
                                                )}
                                                {ins.status === 'ACTIVE' && (
                                                    <button className="btn-reject" onClick={() => handleUpdateStatus(ins, 'INACTIVE')}>Revoke</button>
                                                )}
                                                {ins.status !== 'PENDING' && ins.status !== 'ACTIVE' && (
                                                    <span style={{color: '#64748B'}}>-</span>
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
    );
};

export default AdminInsuranceList;
