import axios from "axios";
import {server} from "../../config";

export const loginAPI = async(username, password) => {
   const res =  await axios.post(server + "/auth/login", {username, password})
   return res;
}