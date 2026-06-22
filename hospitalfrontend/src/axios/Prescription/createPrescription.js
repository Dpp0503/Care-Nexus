import api from "../../services/api.js"

export const createPrescription = (data) => {
    try {
        return api.post("/doctor/create-prescription", data);
    } catch (error) {
        return error;
    }
}

export default createPrescription;