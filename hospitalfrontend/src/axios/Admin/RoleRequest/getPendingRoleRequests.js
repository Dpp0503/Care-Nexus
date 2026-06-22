import api from "../../../services/api";

export const getPendingRoleRequests = async () => {
    const result = await api.get('/admin/role-requests/pending');
    return result;
};

export default getPendingRoleRequests;
