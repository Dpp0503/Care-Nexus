import api from "../../../services/api";

export const reviewRoleRequest = async ({ requestId, status }) => {
    const result = await api.post('/admin/role-requests/review', { requestId, status });
    return result;
};

export default reviewRoleRequest;
