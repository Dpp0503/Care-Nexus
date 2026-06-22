import api from "../../services/api.js"

export const updateDoctorProfile = async (formData) => {
    const result = await api.post("/doctor/update-doctor-profile", formData);
    return result;
} 

export default updateDoctorProfile;
