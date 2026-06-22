import api from "../../services/api.js";

export const getAllUsers = () => {
    return api.get("/admin/get-all-users");
}   