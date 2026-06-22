import api from "../../services/api.js"

export const patientCancelAppointment = async(appointmentId) => {
        const res = await api.post(`/patient/cancel-appointment/${appointmentId}`);
        return res;
}       

export default patientCancelAppointment;