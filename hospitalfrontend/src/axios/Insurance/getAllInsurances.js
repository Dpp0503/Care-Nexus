import api from "../../services/api";

export const getAllInsurances = async () => {
    try {
        const res = await api.get("/insurance/get-all-insurances");
        return res;
    } catch (err) {
        console.error("Error fetching all insurances", err);
        throw err;
    }
};

export default getAllInsurances;