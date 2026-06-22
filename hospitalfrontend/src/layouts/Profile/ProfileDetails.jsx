export const ProfileDetails = ({patient}) => {
    return (
        <div>
            <h1>Profile Details</h1>
            <div>
                <p>Name: {patient.firstName == null ? "Not provided" : patient.firstName} {patient.lastName == null ? "Not provided" : patient.lastName}</p>
                <p>Phone: {patient.phoneNumber == null ? "Not provided" : patient.phoneNumber}</p>
                <p>Address: {patient.address == null ? "Not provided" : patient.address}</p>
                <p>Gender: {patient.gender == null ? "Not provided" : patient.gender}</p>
                <p>Date of Birth: {patient.dateOfBirth == null ? "Not provided" : patient.dateOfBirth}</p>
                <p>Blood Group: {patient.bloodGroup == null ? "Not provided" : patient.bloodGroup}</p>
                <p>Allergies: {patient.allergies == null ? "No allergies" : patient.allergies}</p>
                <p>Medical History: {patient.medicalHistory == null ? "No medical history" : patient.medicalHistory}</p>
                <p>Medications: {patient.medications == null ? "No medications" : patient.medications}</p>
                <p>Surgeries: {patient.surgeries == null ? "No surgeries" : patient.surgeries}</p>
                <p>Family History: {patient.familyHistory == null ? "No family history" : patient.familyHistory}</p>
            </div>
        </div>
    )
}

export default ProfileDetails