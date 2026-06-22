import api from "../../services/api";

export const getDoctorProfile = async() => {
    const result = await api.get("/doctor/get-doctor-profile");
    return result;
}

export default getDoctorProfile;
