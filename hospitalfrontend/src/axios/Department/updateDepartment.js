import api from "../../services/api.js";

export const updateDepartment = async(id, name, description, headDoctorId = null, doctorIds = []) => {
    const res = await api.post(`/admin/update-department/${id}`, {name, description, headDoctorId, doctorIds});
    return res;
}


export default updateDepartment;