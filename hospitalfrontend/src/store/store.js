import {configureStore} from "@reduxjs/toolkit"
import authReducer from "../slice/authSlice"
import patientReducer from "../slice/patientSlice"
import adminReducer from "../slice/adminSlice"
import doctorReducer from "../slice/doctorSlice"

export const store = configureStore({
    reducer: {
        auth: authReducer,
        patient: patientReducer,
        admin: adminReducer,
        doctor: doctorReducer
    }
})

export default store;