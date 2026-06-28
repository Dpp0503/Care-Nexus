import api from "../../services/api";

export const patientSearchDepartments = async (keyword) => {
    return await api.get(`/patient/search-departments?q=${keyword}`);
};
