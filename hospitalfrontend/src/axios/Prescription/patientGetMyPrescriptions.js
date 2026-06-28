import api from "../../services/api.js";

export const patientGetMyPrescriptions = async () => {
    return await api.get("/patient/get-my-prescriptions");
};

export default patientGetMyPrescriptions;
    