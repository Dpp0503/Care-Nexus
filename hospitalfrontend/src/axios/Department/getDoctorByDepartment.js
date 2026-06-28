import api from "../../services/api.js"

export const getDoctorByDepartment = async (id, prefix = "patient") => {
    return await api.get(`/${prefix}/get-doctors-by-department/${id}`);
}

export default getDoctorByDepartment;
