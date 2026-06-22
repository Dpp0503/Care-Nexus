import api from "../../services/api.js";

export const getPatientAppointments = async() => {
        const response = await api.get(`/patient/get-patient-appointments`);
        return response;
}

export default getPatientAppointments;