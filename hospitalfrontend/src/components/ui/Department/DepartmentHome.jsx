import { useNavigate } from "react-router-dom";
import { useSelector } from "react-redux";
import { useEffect, useState } from "react";
import getAllDepartment from "../../../axios/Department/getAllDepartment";
import getAllDoctors from "../../../axios/Admin/getAllDoctors";
import deleteDepartment from "../../../axios/Department/deleteDepartment";
import "../Profile/PatientDashboard.css";
import "../Admin/AdminCommandCenter.css";
import AdminNavbar from "../Admin/AdminNavbar.jsx";
import PatientNavbar from "../Profile/PatientNavbar.jsx";

export const DepartmentHome = () => {

    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");
    const [departments, setDepartments] = useState([]);
    const [doctors, setDoctors] = useState([]);
    const auth = useSelector((state) => state.auth);
    const isAdmin = auth?.roles?.includes('ADMIN');
    const navigate = useNavigate();
    
    function toAddDepartment () {
        navigate("/admin/add-department");
    }

    const fetchDoctors = async () => {
        try{
            const result = await getAllDoctors();
            if (result.status === 200) {
                setDoctors(result.data);
            }
        }
        catch(e)
        {
            console.error("Failed to fetch doctors: ", e);
        }
    }

    const fetchAllDepartments = async () => {
        try{
            setLoading(true);
            setError("");
            const result = await getAllDepartment();
            if (result.status === 200) {
                setDepartments(result.data);
            }
        }
        catch(e)
        {
            setError(e.response?.data || e.message || "Something went wrong fetching departments");
        }
        finally
        {
            setLoading(false);
        }
    }

    const toDelete = async(id) => {
        if(!window.confirm("Are you sure you want to delete this department?")) return;
        try{
            setLoading(true);
            setError("");
            const result = await deleteDepartment(id);
            if (result.status === 200) {
                fetchAllDepartments();
            }
        }
        catch(e)
        {
            setError(e.response?.data || e.message || "Failed to delete department");
        }
        finally
        {
            setLoading(false);
        }
    }

    const toUpdate = async(id) => {
        navigate(`/admin/update-department/${id}`);
    }

    const toView = async (id) => {
        navigate(`/department/details/${id}`)
    }

    useEffect(()=> {
        fetchDoctors();
        fetchAllDepartments();
    },[])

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
                            {isAdmin ? 'Admin Portal' : 'Patient Portal'} / <b>Hospital Departments</b>
                        </span>
                    </div>
                    <div>
                        <button onClick={() => navigate("/logout")} style={{padding: '8px 16px', border: '1px solid #e2e8f0', borderRadius: '6px', background: 'white', cursor: 'pointer'}}>Logout</button>
                    </div>
                </div>

                <div className="workspace-content" style={{display: 'block'}}>
                    <div className="workspace-table-section" style={{marginTop: 0}}>
                        <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px'}}>
                            <div>
                                <h2 style={{margin: '0 0 8px 0'}}>Hospital Departments</h2>
                                <p style={{margin: 0, color: '#64748B'}}>View all clinical departments, heads, and assigned medical staff.</p>
                            </div>
                            {isAdmin && (
                                <button onClick={toAddDepartment} className="btn-action-primary" style={{padding: '10px 20px'}}>+ Add Department</button>
                            )}
                        </div>

                        {error && <div style={{ color: "red", padding: "16px", backgroundColor: "#FEE2E2", borderRadius: "8px", marginBottom: "16px" }}>{error}</div>}
                        {loading && <div className="loading-overlay" style={{height: '100px'}}>Loading departments...</div>}

                        {!loading && !error && departments.length === 0 ? (
                            <div className="empty-state">
                                <h3 style={{ color: "#0f172a", margin: "0 0 8px 0" }}>No Departments Found</h3>
                                <p style={{ margin: 0 }}>There are currently no departments configured in the system.</p>
                            </div>
                        ) : (
                            !loading && !error && (
                                <table className="workspace-data-table">
                                    <thead>
                                        <tr>
                                            <th>ID</th>
                                            <th>Department Name</th>
                                            <th>Description</th>
                                            <th>Head Doctor</th>
                                            <th>Doctors Assigned</th>
                                            <th>Actions</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {departments.map((dept) => (
                                            <tr key={dept.id}>
                                                <td style={{fontWeight: '500', color: '#64748B'}}>#{dept.id}</td>
                                                <td style={{fontWeight: '600', color: '#0F766E'}}>{dept.name}</td>
                                                <td><div style={{maxWidth: '250px', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis'}} title={dept.description}>{dept.description}</div></td>
                                                <td style={{fontWeight: '500'}}>
                                                    {doctors.find((doctor) => doctor.id === dept.headDoctorId) ? `Dr. ${doctors.find((doctor) => doctor.id === dept.headDoctorId).name}` : <span style={{color: '#94a3b8'}}>Not Assigned</span>}
                                                </td>
                                                <td>
                                                    {dept.doctorIds && dept.doctorIds.length > 0 ? (
                                                        <span title={dept.doctorIds.map(d=> d.name).join(", ")} style={{color: '#0f172a'}}>
                                                            {dept.doctorIds.slice(0,2).map(d=> d.name).join(", ")}
                                                            {dept.doctorIds.length > 2 && (
                                                                <span style={{ color: "#0284C7", cursor: "help", marginLeft: "4px", fontWeight: '600' }}>
                                                                    +{dept.doctorIds.length - 2}
                                                                </span>
                                                            )}
                                                        </span>
                                                    ) : <span style={{color: '#94a3b8'}}>None</span>}
                                                </td>
                                                <td>
                                                    <div style={{display: 'flex', gap: '8px'}}>
                                                        <button className="btn-action-secondary" onClick={() => toView(dept.id)}>View</button>
                                                        {isAdmin && (
                                                            <>
                                                                <button className="btn-action-primary" onClick={() => toUpdate(dept.id)}>Edit</button>
                                                                <button className="btn-action-secondary" onClick={() => toDelete(dept.id)} style={{color: '#ef4444', borderColor: '#ef4444', backgroundColor: 'transparent'}}>Delete</button>
                                                            </>
                                                        )}
                                                    </div>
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

export default DepartmentHome;