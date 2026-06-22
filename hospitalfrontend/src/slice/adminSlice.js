import { createSlice } from "@reduxjs/toolkit";

const initialState = {
    id: null,
    username: null
}

export const adminSlice = createSlice({
    name: "admin",
    initialState,
    reducers: {
        setAdmin: (state,action) => {
            state.id = action.payload.id;
            state.username = action.payload.username;
        },
        logoutAdmin: (state) => {
            state.id = null;
            state.username = null;
        }
    }
})

export default adminSlice.reducer;
export const { setAdmin, logoutAdmin } = adminSlice.actions;