import api from "../../services/api.js"

export const patientPayBill = async (id) => {
    try
    {
        const res = await api.post(`/patient/pay-bill/${id}`);
        return res;
    }
    catch(err)
    {
        console.log("Error in patientPayBill", err);
        throw err;
    }
}

export default patientPayBill;