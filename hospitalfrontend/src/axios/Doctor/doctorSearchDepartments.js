import api from "../../services/api";

export const doctorSearchDepartments = async (keyword) => {
    return await api.get(`/doctor/search-departments?q=${keyword}`);
};
