import api from "../../services/api";

export const submitRoleRequest = async ({ requestedRole, message }) => {
    const result = await api.post('/user/submit-role-request', { requestedRole, message });
    return result;
};

export default submitRoleRequest;
