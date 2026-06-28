import api from "../../services/api.js";

export const downloadPatientReport = async (appointmentId) => {
    const res = await api.get(`/reports/appointment/${appointmentId}`, {
        responseType: 'blob'
    });
    return res;
};

export default downloadPatientReport;
