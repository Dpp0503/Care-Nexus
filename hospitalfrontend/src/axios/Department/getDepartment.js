import api from "../../services/api";

export const getDepartmentById = async (id, prefix = "patient") => {
    const res = await api.get(`/${prefix}/get-department/${id}`);
    return res;
}

export default getDepartmentById;