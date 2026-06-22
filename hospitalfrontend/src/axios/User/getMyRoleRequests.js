import api from "../../services/api";

export const getMyRoleRequests = async () => {
    const result = await api.get('/user/my-role-requests');
    return result;
};

export default getMyRoleRequests;
