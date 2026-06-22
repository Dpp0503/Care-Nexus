import api from "../services/api";

export const updatePatientProfile = async(request) => {
    // Interceptor automatically attaches baseURL and Authorization header
    const result = await api.post("/patient/update-patient-profile", request);
    return result;
}