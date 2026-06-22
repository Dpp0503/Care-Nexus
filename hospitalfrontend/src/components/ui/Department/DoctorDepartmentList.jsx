import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import getAllDoctorDepartmentsView from "../../../axios/Department/getAllDoctorDepartmentsView";
import "../Prescription/DoctorWorkspace.css";
import DoctorNavbar from "../Doctor/DoctorNavbar.jsx";


const DoctorDepartmentList = () => {
    const navigate = useNavigate();
    const [departments, setDepartments] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        const fetchDepartments = async () => {
            try {
                const res = await getAllDoctorDepartmentsView();
                setDepartments(res);
            } catch (err) {
                setError(err.response?.data?.message || err.message || "Failed to fetch departments");
            } finally {
                setLoading(false);
            }
        };
        fetchDepartments();
    }, []);

    return (
        <div className="workspace-container">
            <DoctorNavbar active="Departments" />

            <div className="workspace-main">
                <div className="workspace-header">
                    <div className="workspace-header-info">
                        <h1>Doctor Portal</h1>
                        <p>Hospital Departments</p>
                    </div>
                    <div>
                        <button onClick={() => navigate("/logout")} style={{padding: '8px 16px', border: '1px solid #e2e8f0', borderRadius: '6px', background: 'white', cursor: 'pointer'}}>Logout</button>
                    </div>
                </div>

                <div className="workspace-content" style={{padding: '40px', display: 'block'}}>
                    {loading && <div className="loading-overlay" style={{height: '100px'}}>Loading departments...</div>}
                    {error && <div style={{ color: "red", padding: "20px" }}>Error: {error}</div>}

                    {!loading && !error && departments.length === 0 && (
                        <div className="empty-state">
                            <h3 style={{ color: "#0f172a", margin: "0 0 8px 0" }}>No Departments Found</h3>
                            <p style={{ margin: 0 }}>There are currently no departments configured in the system.</p>
                        </div>
                    )}

                    {!loading && !error && departments.map(dept => (
                        <div key={dept.id} className="workspace-table-section" style={{marginTop: '0', marginBottom: '24px'}}>
                            <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px'}}>
                                <div>
                                    <h2 style={{margin: '0 0 8px 0', fontSize: '20px'}}>{dept.name}</h2>
                                    <p style={{margin: '0', color: '#64748B', fontSize: '14px'}}>{dept.description}</p>
                                </div>
                                {dept.headDoctorName && (
                                    <div style={{textAlign: 'right', backgroundColor: '#F0FDFA', padding: '12px 16px', borderRadius: '8px', border: '1px solid #CCFBF1'}}>
                                        <div style={{fontSize: '12px', color: '#0F766E', fontWeight: 'bold', textTransform: 'uppercase', marginBottom: '4px'}}>Head of Department</div>
                                        <div style={{fontSize: '16px', color: '#0f172a', fontWeight: 'bold'}}>Dr. {dept.headDoctorName}</div>
                                        <div style={{fontSize: '14px', color: '#0F766E'}}>{dept.headDoctorSpecialization}</div>
                                    </div>
                                )}
                            </div>

                            {dept.doctors && dept.doctors.length > 0 ? (
                                <table className="workspace-data-table">
                                    <thead>
                                        <tr>
                                            <th>Doctor Name</th>
                                            <th>Specialization</th>
                                            <th>Qualification</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {dept.doctors.map(doctor => (
                                            <tr key={doctor.id}>
                                                <td style={{fontWeight: '500'}}>Dr. {doctor.name}</td>
                                                <td>{doctor.specialization}</td>
                                                <td>{doctor.qualification}</td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            ) : (
                                <div style={{padding: '16px', backgroundColor: '#F8FAFC', borderRadius: '6px', color: '#64748B', fontStyle: 'italic', fontSize: '14px'}}>
                                    No doctors assigned to this department yet.
                                </div>
                            )}
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
};

export default DoctorDepartmentList;
