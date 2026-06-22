import api from "../../services/api.js"

export const doctorUpdateAppointment = async (request, appointmentId) => {
    try {
        const response = await api.post(`/doctor/update-appointment-status/${appointmentId}`, request);
        return response.data;
    } catch (error) {
        console.log(error);
        return error;
        
    }
}    

export default doctorUpdateAppointment;