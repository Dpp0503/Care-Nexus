import api from "../../services/api.js"

export const patientGetBillByStatus = async (status) => {
    try {
        const res = await api.get(`/patient/get-bill-by-status/${status}`);
        return res;
    } catch (err) {
        console.log("Error in patientGetBillByStatus", err);
        throw err;
    }
}

export default patientGetBillByStatus;
