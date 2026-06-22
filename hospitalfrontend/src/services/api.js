import axios from "axios"

axios.defaults.baseURL = "http://localhost:8081/api/v1"

axios.interceptors.request.use(
    (config) => {   
        const token = localStorage.getItem("jwt_token");
        // Don't attach token for login or register endpoints
        if(token && !config.url.includes("/auth/"))
        {
            config.headers.Authorization = `Bearer ${token}`;
        }
        console.log("Request sent: ", config.url);
        return config;
    },
    (error) => {
        console.log("Request failed: ",error);
        return Promise.reject(error);
    }
)

axios.interceptors.response.use(
    (response) => {
        console.log("Response recieved: ", response.url);
        return response;
    },
    (error) => {
        console.log("Response failed: ", error);
        if(error.response?.status === 401)
        {
            console.log("Token Failed")
            window.location.href = "/logout";
        }
        return Promise.reject(error);
    }
)

export default axios;