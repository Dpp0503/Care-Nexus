import { useEffect, useState } from "react";
import getDoctorByDepartment from "../../../axios/Department/getDoctorByDepartment";
import getDepartmentById from "../../../axios/Department/getDepartment";
import { useParams, useNavigate } from "react-router-dom";
import { useSelector } from "react-redux";
import "../Profile/PatientDashboard.css";
import "../Admin/AdminCommandCenter.css";
import AdminNavbar from "../Admin/AdminNavbar.jsx";
import PatientNavbar from "../Profile/PatientNavbar.jsx";

export const DepartmentDetails = () => {

    const { id } = useParams();
    const [department, setDepartment] = useState({
        name: "",
        description: "",
        headDoctor: "",
        doctorsList: [] 
    });
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const navigate = useNavigate();

    const auth = useSelector((state) => state.auth);
    const isAdmin = auth?.roles?.includes('ADMIN');

    const loadData = async () => {
        try {
            setLoading(true);
            
            const [deptResponse, docResponse] = await Promise.all([
                getDepartmentById(id),
                getDoctorByDepartment(id)
            ]);

            if (deptResponse.status === 200) {
                const data = deptResponse.data;
                const deptDoctors = docResponse.status === 200 ? docResponse.data : [];
                
                setDepartment({
                    name: data.name || "",
                    description: data.description || "",
                    headDoctor: data.headDoctorId || "",
                    doctorsList: deptDoctors
                });
            } else {
                setError("Failed to load department details");
            }
        } catch (error) {
            setError(error.response?.data || "Error fetching department data");
        } finally {
            setLoading(false);
        }
    }

    useEffect(() => {
        loadData();
    }, [id]);

    const headDoctorObj = department.doctorsList.find(doc => doc.id === department.headDoctor);
    const headDoctorName = headDoctorObj ? headDoctorObj.name : "None Assigned";

    const renderSidebar = () => {
        if (isAdmin) {
            return <AdminNavbar active="Departments" />;
        } else {
            return <PatientNavbar active="Departments" />;
        }
    };

    return(
        <div className={isAdmin ? "admin-dashboard-container" : "dashboard-container"}>
            {renderSidebar()}

            <div className={isAdmin ? "admin-main" : "main-content"}>
                <div className={isAdmin ? "admin-header" : "header"}>
                    <div>
                        <span style={{color: '#64748B', fontSize: '14px'}}>
                            {isAdmin ? 'Admin Portal' : 'Patient Portal'} / Departments / <b>{department.name || 'Details'}</b>
                        </span>
                    </div>
                    <div>
                        <button onClick={() => navigate("/logout")} style={{padding: '8px 16px', border: '1px solid #e2e8f0', borderRadius: '6px', background: 'white', cursor: 'pointer'}}>Logout</button>
                    </div>
                </div>

                <div className="workspace-content" style={{display: 'block'}}>
                    
                    {error && <div style={{ color: "red", padding: "16px", backgroundColor: "#FEE2E2", borderRadius: "8px", marginBottom: "16px" }}>{error}</div>}
                    {loading && <div className="loading-overlay" style={{height: '100px'}}>Loading department details...</div>}

                    {!loading && !error && (
                        <>
                            <div className="form-section" style={{marginBottom: '24px', display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start'}}>
                                <div style={{maxWidth: '70%'}}>
                                    <div style={{fontSize: '12px', fontWeight: '600', textTransform: 'uppercase', color: '#0F766E', letterSpacing: '0.5px', marginBottom: '4px'}}>Department Overview</div>
                                    <h2 style={{margin: '0 0 16px 0', border: 'none', padding: 0}}>{department.name}</h2>
                                    <p style={{color: '#64748B', lineHeight: '1.6', margin: 0}}>{department.description}</p>
                                </div>
                                
                                <div style={{backgroundColor: '#F8FAFC', padding: '16px 24px', borderRadius: '8px', border: '1px solid #e2e8f0', minWidth: '200px'}}>
                                    <label style={{display: 'block', fontSize: '12px', color: '#64748B', fontWeight: '600', textTransform: 'uppercase', marginBottom: '8px'}}>Head of Department</label>
                                    <div style={{fontWeight: '600', color: '#0f172a', fontSize: '16px'}}>
                                        {headDoctorName !== "None Assigned" ? `Dr. ${headDoctorName}` : headDoctorName}
                                    </div>
                                </div>
                            </div>

                            <div className="workspace-table-section" style={{marginTop: 0}}>
                                <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px'}}>
                                    <h2 style={{margin: 0}}>Medical Staff ({department.doctorsList.length})</h2>
                                </div>

                                {department.doctorsList.length === 0 ? (
                                    <div className="empty-state">
                                        <h3 style={{ color: "#0f172a", margin: "0 0 8px 0" }}>No Doctors Assigned</h3>
                                        <p style={{ margin: 0 }}>This department currently has no medical staff assigned.</p>
                                    </div>
                                ) : (
                                    <table className="workspace-data-table">
                                        <thead>
                                            <tr>
                                                <th>Doctor Name</th>
                                                <th>Qualification</th>
                                                <th>Specialization</th>
                                                <th>Consultation Fee</th>
                                                {!isAdmin && <th>Action</th>}
                                            </tr>
                                        </thead>
                                        <tbody>
                                            {department.doctorsList.map(doctor => (
                                                <tr key={doctor.id}>
                                                    <td style={{fontWeight: '600', color: '#0f172a'}}>
                                                        Dr. {doctor.name}
                                                        {doctor.id === department.headDoctor && (
                                                            <span className="badge active" style={{marginLeft: '8px', fontSize: '10px', padding: '2px 6px'}}>HEAD</span>
                                                        )}
                                                    </td>
                                                    <td style={{color: '#64748B'}}>{doctor.qualification || "N/A"}</td>
                                                    <td>{doctor.specialization || "N/A"}</td>
                                                    <td style={{fontWeight: '500', color: '#0F766E'}}>₹{doctor.consultationFee || 0}</td>
                                                    {!isAdmin && (
                                                        <td>
                                                            <button 
                                                                className="btn-action-primary"
                                                                onClick={() => navigate(`/book-appointment/${doctor.id}`)}
                                                            >
                                                                Book Appointment
                                                            </button>
                                                        </td>
                                                    )}
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                )}
                                
                                <div style={{marginTop: '24px', paddingTop: '16px', borderTop: '1px solid #e2e8f0'}}>
                                    <button onClick={() => navigate("/departments")} className="btn-action-secondary">← Back to Departments</button>
                                </div>
                            </div>
                        </>
                    )}
                </div>
            </div>
        </div>
    )
}

export default DepartmentDetails;