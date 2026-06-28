import api from "../../services/api";

export const adminSearchUsers = async (keyword) => {
    return await api.get(`/admin/search-users?q=${keyword}`);
};
