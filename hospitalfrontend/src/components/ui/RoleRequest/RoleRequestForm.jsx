import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import submitRoleRequest from "../../../axios/User/submitRoleRequest";
import getMyRoleRequests from "../../../axios/User/getMyRoleRequests";
import "../Profile/PatientDashboard.css";
import PatientNavbar from "../Profile/PatientNavbar.jsx";


export const RoleRequestForm = () => {
    const [requestedRole, setRequestedRole] = useState("DOCTOR");
    const [message, setMessage] = useState("");
    const [statusMessage, setStatusMessage] = useState("");
    const [isLoading, setIsLoading] = useState(false);
    const [myRequests, setMyRequests] = useState([]);
    const navigate = useNavigate();

    const fetchMyRequests = async () => {
        try {
            const response = await getMyRoleRequests();
            if (response.status === 200) {
                setMyRequests(response.data);
            }
        } catch (error) {
            console.error("Failed to fetch my requests", error);
        }
    };

    useEffect(() => {
        fetchMyRequests();
    }, []);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setStatusMessage("");
        setIsLoading(true);
        try {
            const response = await submitRoleRequest({ requestedRole, message });
            if (response.status === 200) {
                setStatusMessage("Request submitted successfully!");
                setMessage("");
                fetchMyRequests(); // Refresh the list
            } else {
                setStatusMessage("Failed to submit request.");
            }
        } catch (error) {
            setStatusMessage(error.response?.data || error.message || "Failed to submit request.");
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="dashboard-container">
            <PatientNavbar active="Request Role" />

            {/* Main Content */}
            <div className="main-content">
                <div className="header">
                    <div>
                        <span style={{color: '#64748B', fontSize: '14px'}}>Patient Portal / <b>Request System Role</b></span>
                    </div>
                    <div>
                        <button onClick={() => navigate("/logout")} style={{padding: '8px 16px', border: '1px solid #e2e8f0', borderRadius: '6px', background: 'white', cursor: 'pointer'}}>Logout</button>
                    </div>
                </div>

                <div className="workspace-content" style={{display: 'block', maxWidth: '900px'}}>
                    
                    <div className="form-section" style={{marginBottom: '32px'}}>
                        <h2>Role Change Request</h2>
                        <p style={{color: '#64748B', marginBottom: '24px'}}>If you are a medical professional, you can request an account upgrade here. An administrator will review your request.</p>

                        {statusMessage && (
                            <div style={{ 
                                padding: "16px", 
                                backgroundColor: statusMessage.includes("successfully") ? "#DCFCE7" : "#FEE2E2", 
                                color: statusMessage.includes("successfully") ? "#166534" : "red", 
                                borderRadius: "8px", 
                                marginBottom: "24px",
                                fontWeight: "500" 
                            }}>
                                {statusMessage}
                            </div>
                        )}

                        <form onSubmit={handleSubmit}>
                            <div className="form-grid">
                                <div className="form-group">
                                    <label>Requested Role</label>
                                    <select value={requestedRole} onChange={(e) => setRequestedRole(e.target.value)} required>
                                        <option value="DOCTOR">Doctor</option>
                                        <option value="PATIENT">Patient</option>
                                    </select>
                                </div>
                                <div className="form-group full-width">
                                    <label>Reason / Message</label>
                                    <textarea 
                                        value={message} 
                                        onChange={(e) => setMessage(e.target.value)} 
                                        placeholder="Explain why you are requesting this role (e.g. Please upgrade me to a Doctor account. My license number is XYZ...)"
                                        required
                                    />
                                </div>
                            </div>
                            
                            <div style={{display: 'flex', justifyContent: 'flex-end', borderTop: '1px solid #e2e8f0', paddingTop: '24px', marginTop: '24px'}}>
                                <button type="submit" className="btn-submit" disabled={isLoading} style={{marginTop: 0}}>
                                    {isLoading ? "Submitting..." : "Submit Request"}
                                </button>
                            </div>
                        </form>
                    </div>

                    <div className="workspace-table-section" style={{marginTop: 0}}>
                        <h2>My Previous Requests</h2>
                        
                        {myRequests.length === 0 ? (
                            <div className="empty-state">
                                <p style={{ margin: 0 }}>You have no pending or past role requests.</p>
                            </div>
                        ) : (
                            <table className="workspace-data-table">
                                <thead>
                                    <tr>
                                        <th>Request ID</th>
                                        <th>Requested Role</th>
                                        <th>Submission Date</th>
                                        <th>Status</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {myRequests.map((req) => (
                                        <tr key={req.id}>
                                            <td style={{fontWeight: '500', color: '#0f172a'}}>#{req.id}</td>
                                            <td style={{fontWeight: '600'}}>{req.requestedRole}</td>
                                            <td style={{color: '#64748B'}}>{new Date(req.createdAt).toLocaleString()}</td>
                                            <td>
                                                <span className={`badge ${req.status === 'APPROVED' ? 'active' : req.status === 'REJECTED' ? 'rejected' : 'pending'}`}>
                                                    {req.status}
                                                </span>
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
    );
};

export default RoleRequestForm;
