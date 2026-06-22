import api from "../../services/api.js";

export const getAllPatients = () => {
    return api.get("/admin/get-all-patients");
}

export default getAllPatients;