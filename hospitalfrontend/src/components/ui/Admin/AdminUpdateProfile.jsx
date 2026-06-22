import { useState } from "react";
import { useSelector, useDispatch } from "react-redux";
import { useNavigate } from "react-router-dom";
import api from "../../../services/api";
import "./AdminCommandCenter.css";
import AdminNavbar from "../Admin/AdminNavbar.jsx";


export const AdminUpdateProfile = () => {
    const admin = useSelector((state) => state.admin);
    const navigate = useNavigate();
    
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");
    
    const [username, setUsername] = useState(admin.username || "");
    const [passwordData, setPasswordData] = useState({
        oldPassword: "",
        newPassword: "",
        confirmPassword: ""
    });

    const handleUpdateUsername = async (e) => {
        e.preventDefault();
        try {
            setLoading(true);
            setError("");
            setSuccess("");
            const res = await api.post('/user/update-profile', {
                username: username,
                isActive: true
            });
            setSuccess("Username updated successfully. Please login again.");
            setTimeout(() => {
                navigate("/logout");
            }, 2000);
        } catch (err) {
            setError(err.response?.data || err.message || "Failed to update profile");
        } finally {
            setLoading(false);
        }
    };

    const handleUpdatePassword = async (e) => {
        e.preventDefault();
        if (passwordData.newPassword !== passwordData.confirmPassword) {
            setError("New password and confirm password do not match");
            return;
        }
        try {
            setLoading(true);
            setError("");
            setSuccess("");
            const res = await api.post('/user/update-password', {
                oldPassword: passwordData.oldPassword,
                newPassword: passwordData.newPassword
            });
            setSuccess("Password updated successfully.");
            setPasswordData({ oldPassword: "", newPassword: "", confirmPassword: "" });
        } catch (err) {
            setError(err.response?.data || err.message || "Failed to update password");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="admin-dashboard-container">
            <AdminNavbar active="My Profile" />

            {/* Main Content */}
            <div className="admin-main" style={{overflowY: 'auto'}}>
                <div className="admin-header">
                    <div>
                        <span style={{color: '#64748B', fontSize: '14px'}}>Admin Portal / <b>My Profile</b></span>
                    </div>
                    <div>
                        <span style={{marginRight: '20px', fontWeight: 'bold'}}>{admin.username}</span>
                        <button onClick={() => navigate("/logout")} style={{padding: '8px 16px', border: '1px solid #e2e8f0', borderRadius: '6px', background: 'white', cursor: 'pointer'}}>Logout</button>
                    </div>
                </div>

                <div className="admin-tables-container" style={{padding: '40px', maxWidth: '800px', margin: '0'}}>
                    <div style={{marginBottom: '32px'}}>
                        <h1 style={{fontSize: '28px', margin: '0 0 8px 0', color: '#0f172a'}}>Admin Profile Settings</h1>
                        <p style={{fontSize: '16px', color: '#64748B', margin: '0'}}>Manage your account credentials and security.</p>
                    </div>

                    {loading && <div className="loading-overlay" style={{height: '50px'}}>Processing...</div>}
                    {error && <div style={{color: "red", padding: "12px", background: "#fee2e2", borderRadius: "6px", marginBottom: "20px"}}>{error}</div>}
                    {success && <div style={{color: "#166534", padding: "12px", background: "#dcfce7", borderRadius: "6px", marginBottom: "20px"}}>{success}</div>}
                    
                    <div className="admin-table-section" style={{marginBottom: '24px'}}>
                        <h2 style={{fontSize: '20px', borderBottom: '1px solid #e2e8f0', paddingBottom: '12px', marginBottom: '20px'}}>Account Details</h2>
                        <form onSubmit={handleUpdateUsername} style={{display: 'flex', flexDirection: 'column', gap: '16px'}}>
                            <div style={{display: 'flex', flexDirection: 'column', gap: '8px'}}>
                                <label style={{fontSize: '14px', fontWeight: '600', color: '#334155'}}>Username</label>
                                <input type="text" value={username} onChange={(e) => setUsername(e.target.value)} style={{padding: '12px 16px', border: '1px solid #cbd5e1', borderRadius: '8px', fontSize: '15px'}} required />
                            </div>
                            <button type="submit" className="btn-approve" style={{alignSelf: 'flex-start', padding: '10px 20px'}}>Update Username</button>
                        </form>
                    </div>

                    <div className="admin-table-section">
                        <h2 style={{fontSize: '20px', borderBottom: '1px solid #e2e8f0', paddingBottom: '12px', marginBottom: '20px'}}>Security</h2>
                        <form onSubmit={handleUpdatePassword} style={{display: 'flex', flexDirection: 'column', gap: '16px'}}>
                            <div style={{display: 'flex', flexDirection: 'column', gap: '8px'}}>
                                <label style={{fontSize: '14px', fontWeight: '600', color: '#334155'}}>Current Password</label>
                                <input type="password" value={passwordData.oldPassword} onChange={(e) => setPasswordData({...passwordData, oldPassword: e.target.value})} style={{padding: '12px 16px', border: '1px solid #cbd5e1', borderRadius: '8px', fontSize: '15px'}} required />
                            </div>
                            <div style={{display: 'flex', gap: '16px'}}>
                                <div style={{flex: 1, display: 'flex', flexDirection: 'column', gap: '8px'}}>
                                    <label style={{fontSize: '14px', fontWeight: '600', color: '#334155'}}>New Password</label>
                                    <input type="password" value={passwordData.newPassword} onChange={(e) => setPasswordData({...passwordData, newPassword: e.target.value})} style={{padding: '12px 16px', border: '1px solid #cbd5e1', borderRadius: '8px', fontSize: '15px'}} required />
                                </div>
                                <div style={{flex: 1, display: 'flex', flexDirection: 'column', gap: '8px'}}>
                                    <label style={{fontSize: '14px', fontWeight: '600', color: '#334155'}}>Confirm New Password</label>
                                    <input type="password" value={passwordData.confirmPassword} onChange={(e) => setPasswordData({...passwordData, confirmPassword: e.target.value})} style={{padding: '12px 16px', border: '1px solid #cbd5e1', borderRadius: '8px', fontSize: '15px'}} required />
                                </div>
                            </div>
                            <button type="submit" className="btn-approve" style={{alignSelf: 'flex-start', padding: '10px 20px', backgroundColor: '#0284C7', color: 'white'}}>Update Password</button>
                        </form>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default AdminUpdateProfile;
