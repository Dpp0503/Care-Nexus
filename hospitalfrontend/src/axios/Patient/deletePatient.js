import api from "../../services/api.js"

export const deletePatient = async (id) => {
    const result = await api.delete(`/patient/delete-patient-profile`, {id});
    return result;
}

export default deletePatient;