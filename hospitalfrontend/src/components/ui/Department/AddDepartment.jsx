import { useEffect, useState } from "react"
import getAllDoctors from "../../../axios/Admin/getAllDoctors.js"
import addDepartment from "../../../axios/Department/addDepartment.js"
import { useNavigate } from "react-router-dom";

export const AddDepartment = () => {
    const [doctors, setDoctors] = useState([]); 
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const navigate = useNavigate();

    const handleAddDepartment = async (e) => {
        try {
            setLoading(true);
            setError("");
            e.preventDefault();
            const name = e.target.name.value;
            const description = e.target.description.value;
            const headDoctorId = e.target.headDoctorId.value === "" ? null : Number(e.target.headDoctorId.value);
            const doctorIds = Array.from(e.target.doctorIds.selectedOptions).map(option => Number(option.value));
            const result = await addDepartment(name, description, headDoctorId, doctorIds);
            if(result.status === 200){
                navigate("/departments");
            }else{
                setError(result.data || "Failed to add department");
            }
        } catch (error) {
            setError(error.response?.data || error.message || "Something went wrong");
        }finally{
            setLoading(false);
        }
    }
    
    async function fetchDoctors(){
        try{
            setLoading(true);
            setError("");
            const response = await getAllDoctors();
            setDoctors(response.data);
        }catch(error){
            setError(error.response?.data || error.message || "Something went wrong");
        }finally{
            setLoading(false);
        }
    }
    useEffect(()=> {
        fetchDoctors();
    }, [])

    return(
        <div>
            <h1>Add Department</h1>
            {error && <p style={{color: "red"}}>{error}</p>}
            {loading && <p>Loading...</p>}
            <form onSubmit={handleAddDepartment}>
                <label htmlFor="name">Name</label>
                <input type="text" id="name" name="name" />
                <label htmlFor="description">Description</label>
                <input type="text" id="description" name="description" />
                <label htmlFor="headDoctorId">Head Doctor Id</label>
                <select id="headDoctorId" name="headDoctorId">
                    <option value="">No Head Doctor</option>
                    {doctors.map((doctor) => (
                        <option key={doctor.id} value={doctor.id}>{doctor.name}</option>
                    ))}
                </select>
                <label htmlFor="doctorIds">Doctor Ids</label>
                <select id="doctorIds" name="doctorIds" multiple>
                    {doctors.map((doctor) => (
                        <option key={doctor.id} value={doctor.id}>{doctor.name}</option>
                    ))}
                </select>
                <button type="submit">Add Department</button>
            </form>
        </div>
    )
}