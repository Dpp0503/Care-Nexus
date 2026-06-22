import api from "../../services/api.js"

export const patientPayBillInsurance = async (billId) => {
    try {
        const res = await api.post(`/payment/pay-bill-insurance/${billId}`);
        return res;
    } catch (err) {
        console.log("Error in patientPayBillInsurance", err);
        throw err;
    }
}

export default patientPayBillInsurance;
