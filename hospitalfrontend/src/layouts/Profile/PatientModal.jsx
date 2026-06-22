import React from 'react';

const PatientModal = ({ patient, onClose }) => {
    if (!patient) return null;

    return (
        <div style={{
            position: "fixed", top: 0, left: 0, right: 0, bottom: 0,
            backgroundColor: "rgba(0,0,0,0.5)", display: "flex",
            justifyContent: "center", alignItems: "center", zIndex: 1000
        }}>
            <div style={{
                backgroundColor: "white", padding: "30px", borderRadius: "8px",
                maxWidth: "650px", width: "90%", maxHeight: "90vh", overflowY: "auto",
                boxShadow: "0 4px 6px rgba(0,0,0,0.1)", overflowX: "hidden"
            }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", borderBottom: "1px solid #ccc", paddingBottom: "10px", marginBottom: "20px" }}>
                    <h3 style={{ margin: 0 }}>Patient Medical File</h3>
                    <button onClick={onClose} style={{ cursor: "pointer", background: "none", border: "none", fontSize: "18px", fontWeight: "bold" }}>&times;</button>
                </div>
                
                <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
                    <p><strong>Name:</strong> {patient.firstName} {patient.lastName}</p>
                    <p><strong>Phone:</strong> {patient.phoneNumber}</p>
                    <p><strong>Gender:</strong> {patient.gender}</p>
                    <p><strong>Date of Birth:</strong> {patient.dateOfBirth}</p>
                    <p><strong>Blood Group:</strong> <span style={{ color: "red", fontWeight: "bold" }}>{patient.bloodGroup}</span></p>
                    <p><strong>Allergies:</strong> {patient.allergies || "None reported"}</p>
                    <p><strong>Medical History:</strong> {patient.medicalHistory || "None"}</p>
                    <p><strong>Current Medications:</strong> {patient.medications || "None"}</p>
                    <p><strong>Past Surgeries:</strong> {patient.surgeries || "None"}</p>
                    <p><strong>Family History:</strong> {patient.familyHistory || "None"}</p>
                </div>
                
                <div style={{ marginTop: "20px", textAlign: "right" }}>
                    <button onClick={onClose} style={{ padding: "8px 16px", cursor: "pointer" }}>Close File</button>
                </div>
            </div>
        </div>
    );
};

export default PatientModal;
