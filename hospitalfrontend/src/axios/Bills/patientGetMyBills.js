import api from "../../services/api.js"

export const patientGetMyBills = async () => {
    try {
        const res = await api.get(`/patient/get-my-bills`);
        return res;
    } catch (err) {
        console.log("Error in patientGetMyBills", err);
        throw err;
    }
}

export default patientGetMyBills;
