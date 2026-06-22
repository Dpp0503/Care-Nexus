import api from "../../services/api";

const getAllDoctorDepartmentsView = async () => {
    try {
        const res = await api.get('/doctor/get-doctor-departments-view');
        return res.data;
    } catch (e) {
        throw e;
    }
}

export default getAllDoctorDepartmentsView;
