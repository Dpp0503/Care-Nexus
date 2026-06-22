import api from "../../services/api.js";

export const addDepartment = async (name, description, headDoctorId = null, doctorIds = []) => {
    const result = await api.post("/admin/add-department", {name, description, headDoctorId, doctorIds});
    return result;
}

export default addDepartment;