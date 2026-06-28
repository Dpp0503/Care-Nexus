import api from "../../services/api";

export const adminUpdateInsurance = async (id, insuranceData) => {
    try {
        const res = await api.post(`/insurance/update/${id}`, insuranceData);
        return res;
    } catch (err) {
        console.error("Error updating insurance status", err);
        throw err;
    }
};


export default adminUpdateInsurance;