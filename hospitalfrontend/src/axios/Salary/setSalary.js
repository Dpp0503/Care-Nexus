import api from "../../services/api";

const setSalary = async (doctorId, salaryData) => {
    try {
        const res = await api.post(`/admin/salary/set/${doctorId}`, salaryData);
        return res.data;
    } catch (error) {
        throw error;
    }
}

export default setSalary;
