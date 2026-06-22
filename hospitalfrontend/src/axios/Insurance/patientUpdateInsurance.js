import api from "../../services/api.js"

export const patientUpdateInsurance = async (id, insuranceData) => {
    try {
        const res = await api.post(`/insurance/update/${id}`, insuranceData);
        return res;
    } catch (err) {
        console.log("Error in patientUpdateInsurance", err);
        throw err;
    }
}

export default patientUpdateInsurance;
