import api from "../../services/api.js"

export const patientGetPrescriptionById = async (id) => {
    try
    {
        const res = await api.get(`/patient/get-prescription-by-id/${id}`);
        return res;
    }
    catch(err)
    {
        console.log("Error in patientGetPrescriptionById", err);
        throw err;
    }
}