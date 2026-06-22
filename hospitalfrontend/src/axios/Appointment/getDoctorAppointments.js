import api from "../../services/api.js"

export const getDoctorAppointments = async() => {
    const res = await api.get("/doctor/get-doctor-appointments");
    return res;
}

export default getDoctorAppointments;