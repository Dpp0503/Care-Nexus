import api from "../../services/api";

const paySalary = async (doctorId) => {
    try {
        const res = await api.post(`/admin/salary/pay/${doctorId}`);
        return res.data;
    } catch (error) {
        throw error;
    }
}

export default paySalary;
