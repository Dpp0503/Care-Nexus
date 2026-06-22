import api from "../../services/api.js"

export const patientUpdateAppointment = async (id, doctorId,hourSlot,reason,status, appointmentDate) => {
    const res = await api.post(`/patient/update-appointment/${id}`, {
        doctorId,
        hourSlot,
        reason,
        status,
        appointmentDate
    })
    return res;
}


export default patientUpdateAppointment;
