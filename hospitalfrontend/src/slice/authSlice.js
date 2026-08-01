import { createSlice } from "@reduxjs/toolkit";

const initialState = {
    userId: null,
    isAuthenticated: false,
    token: null,
    loading: false,
    error: null,
    roles: []
}

const authSlice = createSlice({
    name: 'auth',
    initialState,
    reducers: {
        authSuccess: (state, action) => {
            state.userId = action.payload.userId;
            state.isAuthenticated = true;
            state.token = action.payload.token;
            state.loading = false;
            state.error = null;
            state.roles = action.payload.roles;
        },

        authFail: (state, action) => {
            state.userId = null;
            state.isAuthenticated = false;
            state.token = null;
            state.loading = false;
            state.error = action.payload;
            state.roles = null;
        },

        logout: (state) => {
            localStorage.removeItem("jwt_token");
            localStorage.removeItem("redux_auth_state");
            state.userId = null;
            state.isAuthenticated = false;
            state.token = null;
            state.loading = false;
            state.error = null;
            state.roles = null;
        },

        authLoading: (state) => {
            state.loading = true;
            state.error = null;
            state.roles = null;
        }
    } 
})

export const {authSuccess, authFail, logout, authLoading} = authSlice.actions;

export default authSlice.reducer;