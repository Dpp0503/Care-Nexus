import api from "../services/api";

export const getPatientProfile = async() => {
    // The interceptor automatically handles baseURL and Authorization!
    const result = await api.get("/patient/get-patient-profile");
    return result;
}