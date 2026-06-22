import api from "../../services/api.js"

export const patientGetMyInsurance = async () => {
    try {
        const res = await api.get(`/patient/get-my-insurance`);
        return res;
    } catch (err) {
        console.log("Error in patientGetMyInsurance", err);
        throw err;
    }
}

export default patientGetMyInsurance;
