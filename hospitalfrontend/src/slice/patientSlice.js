import { createSlice } from "@reduxjs/toolkit";

const initialState = {
    id: null,
    firstName: "",
    lastName: "",
    phoneNumber: "",
    address: "",
    dateOfBirth: "",
    gender: "",
    bloodGroup: "",
    allergies: "",
    medicalHistory: "",
    medications: "",
    surgeries: "",
    familyHistory: "",
    isComplete: false,
}

const patientSlice = createSlice({
    name: "patient",
    initialState,
    reducers: {
        setPatient: (state, action) => {
            state.id = action.payload.id;
            state.firstName = action.payload.firstName;
            state.lastName = action.payload.lastName;
            state.phoneNumber = action.payload.phoneNumber;
            state.address = action.payload.address;
            state.dateOfBirth = action.payload.dateOfBirth;
            state.gender = action.payload.gender;
            state.bloodGroup = action.payload.bloodGroup;
            state.allergies = action.payload.allergies;
            state.medicalHistory = action.payload.medicalHistory;
            state.medications = action.payload.medications;
            state.surgeries = action.payload.surgeries;
            state.familyHistory = action.payload.familyHistory;
            state.isComplete = action.payload.isComplete;
        },
        unsetPatient: (state) => {
            state.id = null;
            state.firstName = "";
            state.lastName = "";
            state.phoneNumber = "";
            state.address = "";
            state.dateOfBirth = "";
            state.gender = "";
            state.bloodGroup = "";
            state.allergies = "";
            state.medicalHistory = "";
            state.medications = "";
            state.surgeries = "";
            state.familyHistory = "";
            state.isComplete = false;
        }
    }
})

export default patientSlice.reducer;
export const { setPatient, unsetPatient } = patientSlice.actions;
