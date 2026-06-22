import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { getAllDoctors } from "../../../axios/Admin/getAllDoctors.js";
import "./AdminCommandCenter.css";
import AdminNavbar from "../Admin/AdminNavbar.jsx";


export const DoctorList = () => {
    const [doctors, setDoctors] = useState([]);
    const [error, setError] = useState("");
    const [isLoading, setIsLoading] = useState(true);
    const navigate = useNavigate();

    useEffect(() => {
        const fetchDoctors = async () => {
            try {
                const response = await getAllDoctors();
                if (response.data.length === 0) {
                    setError("No doctors found");
                } else {
                    setDoctors(response.data);
                }
            } catch (error) {
                console.error("Error fetching doctors:", error);
                setError("Failed to fetch doctors");
            }
            finally {
                setIsLoading(false);
            }
        };
        fetchDoctors();
    }, []);

    return(
        <div className="admin-dashboard-container">
            <AdminNavbar active="Doctors" />

            <div className="admin-main">
                <div className="admin-header">
                    <div>
                        <span style={{color: '#64748B', fontSize: '14px'}}>Admin Portal / <b>Doctors</b></span>
                    </div>
                    <div>
                        <button onClick={() => navigate("/logout")} style={{padding: '8px 16px', border: '1px solid #e2e8f0', borderRadius: '6px', background: 'white', cursor: 'pointer'}}>Logout</button>
                    </div>
                </div>

                <div className="admin-table-section">
                    <h2>Doctor List</h2>
                    {isLoading && <div>Loading doctors...</div>}
                    {!isLoading && error && <div style={{color: "red"}}>{error}</div>}
                    {!isLoading && !error && doctors.length === 0 && <div className="empty-state">No doctors found.</div>}
                    {!isLoading && !error && doctors.length > 0 && (
                        <table className="admin-data-table">
                            <thead>
                                <tr>
                                    <th>Id</th>
                                    <th>Name</th>
                                    <th>Specialization</th>
                                    <th>Qualification</th>
                                    <th>Consultation Fee</th>
                                </tr>
                            </thead>
                            <tbody>
                                {doctors.map((doctor) => (
                                    <tr key={doctor.id}>
                                        <td>{doctor.id}</td>
                                        <td>{doctor.name}</td>
                                        <td>{doctor.specialization}</td>
                                        <td>{doctor.qualification}</td>
                                        <td>₹{doctor.consultationFee}</td>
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

export default DoctorList;