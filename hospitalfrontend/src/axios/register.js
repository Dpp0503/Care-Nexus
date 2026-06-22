import axios from "axios";
import { server } from "../../config";

export const registerAPI = async(username, password, role) => {
    const res = await axios.post(server + "/auth/register", {username, password, role});
        return res;
}