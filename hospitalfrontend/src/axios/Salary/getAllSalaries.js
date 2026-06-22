import api from "../../services/api";

const getAllSalaries = async () => {
    try {
        const res = await api.get('/admin/salary/all');
        return res.data;
    } catch (error) {
        throw error;
    }
}

export default getAllSalaries;
