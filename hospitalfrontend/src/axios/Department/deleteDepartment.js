import api from "../../services/api.js"

export const deleteDepartment = async (id) => {
    const res = await api.delete(`/admin/delete-department/${id}`)
    return res;
}

export default deleteDepartment;