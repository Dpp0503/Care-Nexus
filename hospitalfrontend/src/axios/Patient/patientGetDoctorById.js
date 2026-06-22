import api from "../../services/api";

const patientGetDoctorById = async(id)=>{
    const response = await api.get(`/patient/get-doctor-by-id/${id}`);
    return response;
}

export default patientGetDoctorById;