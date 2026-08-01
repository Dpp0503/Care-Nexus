import axios from "axios"
import toast from "react-hot-toast"

axios.defaults.baseURL = import.meta.env.VITE_API_BASE_URL || "http://localhost:8081/api/v1";

axios.interceptors.request.use(
    (config) => {   
        const token = localStorage.getItem("jwt_token");
        // Don't attach token for login or register endpoints
        if(token && !config.url.includes("/auth/"))
        {
            config.headers.Authorization = `Bearer ${token}`;
        }
        return config;
    },
    (error) => {
        return Promise.reject(error);
    }
)

axios.interceptors.response.use(
    (response) => {
        return response;
    },
    (error) => {
        console.error("API Error: ", error);
        
        if (!error.response) {
            // Network error (Server down, no internet, CORS)
            toast.error("Network error. Please check your connection or try again later.");
            return Promise.reject(error);
        }

        const status = error.response.status;
        const message = error.response.data?.message || "An unexpected error occurred.";

        switch (status) {
            case 400:
                toast.error(message);
                break;
            case 401:
                toast.error("Session expired. Please log in again.");
                window.location.href = "/logout";
                break;
            case 403:
                toast.error("You are not authorized to perform this action.");
                break;
            case 404:
                toast.error(message || "The requested resource could not be found.");
                break;
            case 500:
                toast.error("Internal Server Error. Please try again later.");
                break;
            default:
                toast.error(message);
        }

        return Promise.reject(error);
    }
)

export default axios;