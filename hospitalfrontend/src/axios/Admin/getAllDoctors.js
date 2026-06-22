import api from "../../services/api.js";

export const getAllDoctors = () => {
    return api.get("/patient/get-all-doctors");
}

export default getAllDoctors;