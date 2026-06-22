import api from "../../../services/api";

export const getAllRoleRequests = async () => {
    const result = await api.get('/admin/role-requests/all');
    return result;
};

export default getAllRoleRequests;
