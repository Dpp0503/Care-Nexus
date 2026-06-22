import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import getPendingRoleRequests from "../../../axios/Admin/RoleRequest/getPendingRoleRequests";
import getAllRoleRequests from "../../../axios/Admin/RoleRequest/getAllRoleRequests";
import reviewRoleRequest from "../../../axios/Admin/RoleRequest/reviewRoleRequest";
import "./AdminCommandCenter.css";
import AdminNavbar from "../Admin/AdminNavbar.jsx";


export const RoleRequestsList = () => {
    const [requests, setRequests] = useState([]);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState(null);
    const [viewMode, setViewMode] = useState("PENDING");
    const navigate = useNavigate();

    const fetchRequests = async () => {
        setIsLoading(true);
        try {
            let response;
            if (viewMode === "PENDING") {
                response = await getPendingRoleRequests();
            } else {
                response = await getAllRoleRequests();
            }
            if (response.status === 200) {
                setRequests(response.data);
            }
        } catch (err) {
            setError(err.response?.data || err.message || "Failed to fetch requests");
        } finally {
            setIsLoading(false);
        }
    };

    useEffect(() => {
        fetchRequests();
    }, [viewMode]);

    const handleReview = async (requestId, status) => {
        try {
            const response = await reviewRoleRequest({ requestId, status });
            if (response.status === 200) {
                await fetchRequests();
            } else {
                setError("Failed to review request.");
            }
        } catch (err) {
            setError(err.response?.data || err.message || "Failed to review request");
        }
    };

    return (
        <div className="admin-dashboard-container">
            <AdminNavbar active="Role Requests" />

            <div className="admin-main">
                <div className="admin-header">
                    <div>
                        <span style={{color: '#64748B', fontSize: '14px'}}>Admin Portal / <b>Role Requests</b></span>
                    </div>
                    <div>
                        <button onClick={() => navigate("/logout")} style={{padding: '8px 16px', border: '1px solid #e2e8f0', borderRadius: '6px', background: 'white', cursor: 'pointer'}}>Logout</button>
                    </div>
                </div>

                <div className="admin-table-section">
                    <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px'}}>
                        <h2>{viewMode === "PENDING" ? "Pending Role Requests" : "All Role Requests"}</h2>
                        <div>
                            <button 
                                className={viewMode === "PENDING" ? "btn-approve" : "btn-reject"}
                                onClick={() => setViewMode("PENDING")} 
                                style={{ marginRight: "10px", backgroundColor: viewMode === "PENDING" ? "#0F766E" : "transparent", color: viewMode === "PENDING" ? "white" : "#64748B", border: "1px solid #0F766E" }}
                            >
                                Pending
                            </button>
                            <button 
                                className={viewMode === "ALL" ? "btn-approve" : "btn-reject"}
                                onClick={() => setViewMode("ALL")}
                                style={{ backgroundColor: viewMode === "ALL" ? "#0F766E" : "transparent", color: viewMode === "ALL" ? "white" : "#64748B", border: "1px solid #0F766E" }}
                            >
                                All History
                            </button>
                        </div>
                    </div>

                    {isLoading && <div>Loading requests...</div>}
                    {!isLoading && error && <div style={{ color: "red" }}>{error}</div>}
                    
                    {!isLoading && !error && requests.length === 0 && (
                        <div className="empty-state">No requests found.</div>
                    )}

                    {!isLoading && !error && requests.length > 0 && (
                        <table className="admin-data-table">
                            <thead>
                                <tr>
                                    <th>ID</th>
                                    <th>Username</th>
                                    <th>Requested Role</th>
                                    <th>Status</th>
                                    <th>Date</th>
                                    <th>Actions</th>
                                </tr>
                            </thead>
                            <tbody>
                                {requests.map((req) => (
                                    <tr key={req.id}>
                                        <td>{req.id}</td>
                                        <td>{req.username}</td>
                                        <td>{req.requestedRole}</td>
                                        <td>
                                            <span className={`badge ${req.status === 'APPROVED' ? 'active' : req.status === 'REJECTED' ? 'rejected' : 'pending'}`}>{req.status}</span>
                                        </td>
                                        <td>{new Date(req.createdAt).toLocaleString()}</td>
                                        <td>
                                            {req.status === "PENDING" ? (
                                                <>
                                                    <button className="btn-approve" onClick={() => handleReview(req.id, "APPROVED")}>Approve</button>
                                                    <button className="btn-reject" onClick={() => handleReview(req.id, "REJECTED")}>Reject</button>
                                                </>
                                            ) : (
                                                <span style={{color: '#64748B'}}>-</span>
                                            )}
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    )}
                </div>
            </div>
        </div>
    );
};

export default RoleRequestsList;
