import api from "../services/api.js";

export const registerAPI = async(username, password, role) => {
    const res = await api.post("/auth/register", {username, password, role});
    return res;
}