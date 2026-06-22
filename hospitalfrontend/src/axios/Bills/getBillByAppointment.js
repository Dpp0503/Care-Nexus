import api from "../../services/api.js"

export const getBillByAppointment = async (id) => {
    try
    {
        const res = await api.get(`/patient/get-my-bills-by-appointment/${id}`);
        return res;
    }
    catch(err)
    {
        console.log("Error in getBillByAppointment", err);
        throw err;
    }
}   

export default getBillByAppointment;