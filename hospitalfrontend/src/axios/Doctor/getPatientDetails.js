import api from "../../services/api.js";

export const getPatientDetails = async (patientId) => {
    try {
        const res = await api.get(`/doctor/get-patient-details/${patientId}`);
        return res;
    } catch (error) {
        throw error;
    }
};

export default getPatientDetails;
