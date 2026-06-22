import api from "../../services/api.js";

export const getPrescriptionById = async (prescriptionId) => {
    try {
        const response = await api.get(`/doctor/get-prescription-by-id/${prescriptionId}`);
        return response;
    } catch (error) {
        throw error;
    }
};

export default getPrescriptionById;
