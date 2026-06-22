import { useEffect, useState } from "react";
import getDepartmentById from "../../../axios/Department/getDepartment";
import getAllDoctors from "../../../axios/Admin/getAllDoctors";
import { useNavigate, useParams } from "react-router-dom";
import updateDepartment from "../../../axios/Department/updateDepartment";


export const UpdateDepartment = () => {

    const { id } = useParams();
    const [department, setDepartment] = useState({
        name: "",
        description: "",
        headDoctorId: "",
        doctorIds: []
    });
    const [doctors, setDoctors] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    const navigate = useNavigate();

    const onChange = (e) => {
        if (e.target.name === "doctorIds") {
            const selectedIds = Array.from(e.target.selectedOptions).map(option => Number(option.value));
            setDepartment({...department, doctorIds: selectedIds});
        } else {
            setDepartment({...department, [e.target.name]: e.target.value});
        }
    }

    const handleSubmit = async (e) => {
        e.preventDefault();
        let name = department.name;
        let description = department.description;
        let headDoctorId = department.headDoctorId === "" ? null : Number(department.headDoctorId);
        let doctorIds = department.doctorIds; // Already an array of numbers!
        
        try {
            const response = await updateDepartment(id, name, description, headDoctorId, doctorIds);
            if(response.status === 200){
                navigate("/departments");
            } else {
                setError(response.data || "Failed to update department");
            }
        } catch (err) {
            setError(err.response?.data || "Failed to update department");
        }
    }   

    const fetchDoctors = async () => {
        try {
            const response = await getAllDoctors();
            if(response.status === 200){
                setDoctors(response.data);
            }
        } catch (error) {
            console.error("Error fetching doctors");
        }
    }

    const fetchDepartment = async () => {
        try {
            const response = await getDepartmentById(id);
            if(response.status === 200){
                const data = response.data;
                setDepartment({
                    name: data.name || "",
                    description: data.description || "",
                    headDoctorId: data.headDoctorId || "",
                    // Extract just the IDs from the array of DoctorResponse objects
                    doctorIds: data.doctorIds ? data.doctorIds.map(doc => doc.id) : [] 
                });
            } else {
                setError(response.data || "Failed to load department details");
            }
        } catch (error) {
            setError(error.response?.data || "Error fetching department");
        }
    }

    const loadData = async () => {
        setLoading(true);
        await Promise.all([fetchDoctors(), fetchDepartment()]);
        setLoading(false);
    }

    useEffect(() => {
        loadData();
    }, [id]);

    return (
        <div>
            <h1>Update Department</h1>
            {loading ? (
                <p>Loading...</p>
            ) : error ? (
                <p style={{ color: "red" }}>{error}</p>
            ) : (
                <form onSubmit={handleSubmit}>
                    <label>Name</label>
                    <br />
                    <input name="name" type="text" value={department.name} onChange={onChange} />
                    <br /><br />
                    
                    <label>Description</label>
                    <br />
                    <input name="description" type="text" value={department.description} onChange={onChange} />
                    <br /><br />
                    
                    <label>Head Doctor</label>
                    <br />
                    <select name="headDoctorId" value={department.headDoctorId} onChange={onChange}>
                        <option value="">No Head Doctor</option>
                        {doctors.map(doctor => (
                            <option key={doctor.id} value={doctor.id}>{doctor.name}</option>
                        ))}
                    </select>
                    <br /><br />
                    
                    <label>Doctors</label>
                    <br />
                    <select name="doctorIds" multiple={true} value={department.doctorIds} onChange={onChange}>
                        {doctors.map(doctor => (
                            <option key={doctor.id} value={doctor.id}>{doctor.name}</option>
                        ))}
                    </select>
                    <br /><br />
                    
                    <button type="submit">Update</button>
                </form>
            )}
        </div>
    )
}

export default UpdateDepartment;