import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { getAllPatients } from "../../../axios/Admin/getAllPatients.js";
import toggleProfileActive from "../../../axios/Admin/toggleProfileActive.js";
import "./AdminCommandCenter.css";
import AdminNavbar from "../Admin/AdminNavbar.jsx";


export const PatientList = () => {
    const [patients, setPatients] = useState([]);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState(null);
    const navigate = useNavigate();

    const fetchPatients = async () => {
        try {
            const response = await getAllPatients();
            if(response.data.length === 0) {
                setError("No patients found");
            } else {
                setPatients(response.data);
            }
        } catch (err) {
            setError(err.message || "Failed to fetch patients");
        } finally {
            setIsLoading(false);
        }
    }

    useEffect(() => {
        fetchPatients();
    }, []);

    const handleActive = async (id, isActive) => {
        try {
            const response = await toggleProfileActive({id, isActive});
            if (response.status === 200) {
                await fetchPatients();
            }
            else{
                setError(response.data || "Failed to toggle active");
            }
        } catch (err) {
            setError(err.message || "Failed to toggle active");
        }
    }

    return (
        <div className="admin-dashboard-container">
            <AdminNavbar active="Patients" />

            <div className="admin-main">
                <div className="admin-header">
                    <div>
                        <span style={{color: '#64748B', fontSize: '14px'}}>Admin Portal / <b>Patients</b></span>
                    </div>
                    <div>
                        <button onClick={() => navigate("/logout")} style={{padding: '8px 16px', border: '1px solid #e2e8f0', borderRadius: '6px', background: 'white', cursor: 'pointer'}}>Logout</button>
                    </div>
                </div>

                <div className="admin-table-section" style={{overflowX: 'auto'}}>
                    <h2>Patients List</h2>
                    {isLoading && <div>Loading patients...</div>}
                    {!isLoading && error && <div style={{color: "red"}}>{error}</div>}
                    {!isLoading && !error && patients.length > 0 && (
                        <table className="admin-data-table" style={{whiteSpace: 'nowrap'}}>
                            <thead>
                                <tr>
                                    <th>Id</th>
                                    <th>Name</th>
                                    <th>Phone</th>
                                    <th>Gender</th>
                                    <th>DOB</th>
                                    <th>Blood Group</th>
                                    <th>Status</th>
                                    <th>Action</th>
                                </tr>
                            </thead>
                            <tbody>
                                {patients.map((patient) => (
                                    <tr key={patient.id}>
                                        <td>{patient.id}</td>
                                        <td>{patient.firstName} {patient.lastName}</td>
                                        <td>{patient.phoneNumber}</td>
                                        <td>{patient.gender}</td>
                                        <td>{patient.dateOfBirth}</td>
                                        <td>{patient.bloodGroup}</td>
                                        <td>
                                            <span className={`badge ${patient.isActive ? 'active' : 'cancelled'}`}>
                                                {patient.isActive ? 'Active' : 'Inactive'}
                                            </span>
                                        </td>
                                        <td>
                                            {patient.isActive ? 
                                                <button className="btn-reject" onClick={() => handleActive(patient.id, patient.isActive)}>Deactivate</button> : 
                                                <button className="btn-approve" onClick={() => handleActive(patient.id, patient.isActive)}>Activate</button>
                                            }
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    )}
                </div>
            </div>
        </div>
    )
}

export default PatientList;