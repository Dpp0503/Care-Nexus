import api from "../../services/api.js"

export const getAllDepartment = async() => {
    const result = await api.get("/patient/get-all-departments");
    return result;
}

export default getAllDepartment;