import api from "../../services/api.js"

export const createAppointment = async (doctorId,hourSlot,appointmentDate,reason) => {
    const result = await api.post("/patient/book-appointment",{doctorId,hourSlot,appointmentDate,reason});
    return result;
}

export default createAppointment;
