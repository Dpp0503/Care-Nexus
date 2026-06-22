import { createSlice } from "@reduxjs/toolkit";

const initialState = {
    id: null,
    name: "",
    specialization: "",
    qualification: "",
    consultationFee: "",
    departments: [],
    isComplete: false,
}

const doctorSlice = createSlice({
    name: "doctor",
    initialState,
    reducers: {
        setDoctor: (state,action) => {
            state.id = action.payload.id;
            state.name = action.payload.name;
            state.specialization = action.payload.specialization;
            state.qualification = action.payload.qualification;
            state.consultationFee = action.payload.consultationFee;
            state.departments = action.payload.departments || [];
            state.isComplete = action.payload.isComplete;
        },

        unsetDoctor: (state,action) => {
            state.id = null;
            state.name = "";
            state.specialization = "";
            state.qualification = "";
            state.consultationFee = "";
            state.departments = [];
            state.isComplete = false;
        }
    }
})

export default doctorSlice.reducer;
export const {setDoctor, unsetDoctor} = doctorSlice.actions;