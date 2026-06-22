import api from "../../services/api";

export const patientDeleteInsurance = async (id) => {
    try {
        const res = await api.delete(`/insurance/delete-insurance/${id}`);
        return res;
    } catch (err) {
        console.error("Error deleting insurance", err);
        throw err;
    }
};
