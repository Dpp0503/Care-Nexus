import api from "../../services/api.js";

export const updatePrescription = async (prescriptionId, data) => {
    try {
        const response = await api.post(`/doctor/update-prescription/${prescriptionId}`, data);
        return response;
    } catch (error) {
        throw error;
    }
};

export default updatePrescription;
