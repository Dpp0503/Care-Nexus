import api from "../../services/api";

export const doctorSearchAppointments = async (keyword) => {
    return await api.get(`/doctor/search-appointments?q=${keyword}`);
};
