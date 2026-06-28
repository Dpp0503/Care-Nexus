import api from "../../services/api.js"

export const adminSearchDepartments = async (keyword) => {
    return await api.get(`/admin/search-departments?q=${keyword}`);
}

export default adminSearchDepartments;
