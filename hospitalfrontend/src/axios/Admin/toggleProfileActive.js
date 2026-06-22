import api from "../../services/api";

export const toggleProfileActive = async({id, isActive}) => {
    const result = await api.post(`/admin/toggle-profile-active`, {id, isActive});
    return result;
}

export default toggleProfileActive;
    