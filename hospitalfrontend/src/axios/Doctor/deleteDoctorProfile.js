import api from "../../services/api";

export const deleteDoctorProfile = async() => {
    const result = await api.delete("/doctor/delete-doctor-profile");
    return result;
}

export default deleteDoctorProfile;