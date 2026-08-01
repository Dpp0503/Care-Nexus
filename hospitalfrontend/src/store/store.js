import {configureStore} from "@reduxjs/toolkit"
import authReducer from "../slice/authSlice"
import patientReducer from "../slice/patientSlice"
import adminReducer from "../slice/adminSlice"
import doctorReducer from "../slice/doctorSlice"

const loadState = () => {
    try {
        const serializedState = localStorage.getItem('redux_auth_state');
        if (serializedState === null) {
            return undefined;
        }
        return JSON.parse(serializedState);
    } catch (err) {
        return undefined;
    }
};

const saveState = (state) => {
    try {
        const serializedState = JSON.stringify(state);
        localStorage.setItem('redux_auth_state', serializedState);
    } catch {
        // ignore write errors
    }
};

export const store = configureStore({
    reducer: {
        auth: authReducer,
        patient: patientReducer,
        admin: adminReducer,
        doctor: doctorReducer
    },
    preloadedState: loadState()
});

store.subscribe(() => {
    saveState({
        auth: store.getState().auth
    });
});

export default store;