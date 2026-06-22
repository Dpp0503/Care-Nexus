import {useSelector, useDispatch} from "react-redux"
import { useNavigate } from "react-router-dom";
import { useEffect, useState } from "react";
import getAllPatients from "../../../axios/Admin/getAllPatients.js";
import getPendingRoleRequests from "../../../axios/Admin/RoleRequest/getPendingRoleRequests.js";
import reviewRoleRequest from "../../../axios/Admin/RoleRequest/reviewRoleRequest.js";
import getAllInsurances from "../../../axios/Insurance/getAllInsurances.js";
import adminUpdateInsurance from "../../../axios/Insurance/adminUpdateInsurance.js";
import getAllSalaries from "../../../axios/Salary/getAllSalaries.js";
import "./AdminCommandCenter.css";
import AdminNavbar from "../Admin/AdminNavbar.jsx";


export const AdminHomeComponent = () => {
    const admin = useSelector((state) => state.admin)
    const navigate = useNavigate();

    const [loading, setLoading] = useState(true);
    const [patients, setPatients] = useState([]);
    const [roleRequests, setRoleRequests] = useState([]);
    const [insurances, setInsurances] = useState([]);
    const [salaries, setSalaries] = useState([]);

    const fetchData = async () => {
        try {
            setLoading(true);
            const [patRes, roleRes, insRes, salRes] = await Promise.all([
                getAllPatients().catch(() => ({ data: [] })),
                getPendingRoleRequests().catch(() => ({ data: [] })),
                getAllInsurances().catch(() => ({ data: [] })),
                getAllSalaries().catch(() => ({ data: [] }))
            ]);

            setPatients(patRes?.data || []);
            setRoleRequests(roleRes?.data || []);
            setInsurances(insRes?.data || []);
            setSalaries(salRes?.data || []);
        } catch (error) {
            console.error(error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchData();
    }, []);

    const handleRoleRequest = async (id, status) => {
        try {
            await reviewRoleRequest({ requestId: id, status: status });
            fetchData();
        } catch (error) {
            alert("Failed to review role request");
        }
    };

    const handleInsurance = async (ins, status) => {
        try {
            const payload = {
                patientId: ins.patientId,
                policyNumber: ins.policyNumber,
                provider: ins.provider,
                coverage: ins.coverage,
                startDate: ins.startDate,
                endDate: ins.endDate,
                status: status
            };
            await adminUpdateInsurance(ins.id, payload);
            fetchData();
        } catch (error) {
            alert("Failed to update insurance");
        }
    };

    const pendingInsurances = insurances.filter(i => i.status === "PENDING");
    const unpaidSalaries = salaries.filter(s => s.status === "PENDING" || s.status === "UNPAID");

    return (
        <div className="admin-dashboard-container">
            {/* Sidebar */}
            <AdminNavbar active="Command Center" />

            <div className="admin-main">
                <div className="admin-header">
                    <div>
                        <span style={{color: '#64748B', fontSize: '14px'}}>Admin Portal / <b>Command Center</b></span>
                    </div>
                    <div>
                        <span style={{marginRight: '20px', fontWeight: 'bold'}}>{admin.username}</span>
                        <button onClick={() => navigate("/logout")} style={{padding: '8px 16px', border: '1px solid #e2e8f0', borderRadius: '6px', background: 'white', cursor: 'pointer'}}>Logout</button>
                    </div>
                </div>

                <div className="admin-metrics-row">
                    <div className="metric-card">
                        <h3>Total Patients</h3>
                        <div className="metric-value">{patients.length}</div>
                    </div>
                    <div className={`metric-card ${roleRequests.length > 0 ? 'pending' : ''}`}>
                        <h3>Pending Role Requests</h3>
                        <div className="metric-value">{roleRequests.length}</div>
                    </div>
                    <div className={`metric-card ${pendingInsurances.length > 0 ? 'pending' : ''}`}>
                        <h3>Pending Insurances</h3>
                        <div className="metric-value">{pendingInsurances.length}</div>
                    </div>
                    <div className={`metric-card ${unpaidSalaries.length > 0 ? 'pending' : ''}`}>
                        <h3>Unpaid Doctor Salaries</h3>
                        <div className="metric-value">{unpaidSalaries.length}</div>
                    </div>
                </div>

                <div className="admin-tables-container">
                    {/* Table 1: Insurance Verifications */}
                    <div className="admin-table-section">
                        <h2>Action Required: Insurance Verifications</h2>
                        {pendingInsurances.length === 0 ? (
                            <div className="empty-state">No pending insurance verifications.</div>
                        ) : (
                            <table className="admin-data-table">
                                <thead>
                                    <tr>
                                        <th>Patient</th>
                                        <th>Provider</th>
                                        <th>Coverage (₹)</th>
                                        <th>Action</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {pendingInsurances.slice(0, 5).map(ins => (
                                        <tr key={ins.id}>
                                            <td>{ins.patientName || `ID ${ins.patientId}`}</td>
                                            <td>{ins.provider}</td>
                                            <td>{ins.coverage}</td>
                                            <td>
                                                <button className="btn-approve" onClick={() => handleInsurance(ins, 'ACTIVE')}>Approve</button>
                                                <button className="btn-reject" onClick={() => handleInsurance(ins, 'REJECTED')}>Reject</button>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        )}
                    </div>

                    {/* Table 2: Role Requests */}
                    <div className="admin-table-section">
                        <h2>Action Required: Role Requests</h2>
                        {roleRequests.length === 0 ? (
                            <div className="empty-state">No pending role requests.</div>
                        ) : (
                            <table className="admin-data-table">
                                <thead>
                                    <tr>
                                        <th>User</th>
                                        <th>Requested Role</th>
                                        <th>Action</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {roleRequests.slice(0, 5).map(req => (
                                        <tr key={req.id}>
                                            <td>{req.username}</td>
                                            <td>{req.requestedRole}</td>
                                            <td>
                                                <button className="btn-approve" onClick={() => handleRoleRequest(req.id, 'APPROVED')}>Approve</button>
                                                <button className="btn-reject" onClick={() => handleRoleRequest(req.id, 'REJECTED')}>Reject</button>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        )}
                    </div>
                </div>
            </div>
        </div>
    )
}

export default AdminHomeComponent;