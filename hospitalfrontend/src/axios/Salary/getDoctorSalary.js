import api from "../../services/api";

const getDoctorSalary = async () => {
    try {
        const res = await api.get('/doctor/salary');
        return res.data;
    } catch (error) {
        throw error;
    }
}

export default getDoctorSalary;
