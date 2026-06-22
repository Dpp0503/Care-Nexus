import api from "../../services/api.js"

export const getDoctorByDepartment = async (id) => {
    return await api.get(`/patient/get-doctors-by-department/${id}`);
}

export default getDoctorByDepartment;
