import api from "../../services/api";

export const patientSearchDoctors = async (keyword) => {
    return await api.get(`/patient/search-doctors?q=${keyword}`);
};
