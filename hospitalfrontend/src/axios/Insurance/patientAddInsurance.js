import api from "../../services/api.js"

export const patientAddInsurance = async (insuranceData) => {
    try {
        const res = await api.post(`/insurance/add`, insuranceData);
        return res;
    } catch (err) {
        console.log("Error in patientAddInsurance", err);
        throw err;
    }
}

export default patientAddInsurance;
