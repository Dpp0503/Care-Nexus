import api from "../../services/api.js"

export const patientVerifyPayment = async (requestData) => {
    try
    {
        const res = await api.post(`/patient/verify-payment`, requestData);
        return res;
    }
    catch(err)
    {
        console.log("Error in patientVerifyPayment", err);
        throw err;
    }
}

export default patientVerifyPayment;