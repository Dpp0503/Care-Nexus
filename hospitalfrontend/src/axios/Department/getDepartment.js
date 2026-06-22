import api from "../../services/api";

export const getDepartmentById = async (id) => {
    const res = await api.get(`/patient/get-department/${id}`);
    return res;
}

export default getDepartmentById;