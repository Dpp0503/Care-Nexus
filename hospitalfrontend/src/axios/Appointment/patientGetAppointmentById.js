import api from "../../services/api.js"

export const patientGetAppointmentById = async(id)=>{
    const res = await api.get(`/patient/get-appointment-by-id/${id}`);
    return res;
}

export default patientGetAppointmentById;