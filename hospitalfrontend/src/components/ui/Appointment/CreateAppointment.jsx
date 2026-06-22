import { useState } from "react";
import { useParams, useNavigate } from "react-router-dom"
import createAppointment from "../../../axios/Appointment/createAppointment";
import "../Profile/PatientDashboard.css"; // Reuse form styles

export const CreateAppointment = () => {
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");
    const navigate = useNavigate();
    
    const [form, setForm] = useState({
        appointmentDate: "",
        hourSlot: "9", // Default to 9 AM
        reason: ""
    });

    const {doctorId} = useParams();

    const onChange = (e) => {
        setForm({...form, [e.target.name]: e.target.value});
    }

    const handleSubmit = async(e) => {
        e.preventDefault();
        setLoading(true);
        setError("");
        setSuccess("");

        try {
            // HTML5 date input returns "YYYY-MM-DD". Backend expects "dd-MM-yyyy"
            const dateParts = form.appointmentDate.split("-");
            if (dateParts.length !== 3) {
                throw new Error("Please select a valid date");
            }
            const formattedDate = `${dateParts[2]}-${dateParts[1]}-${dateParts[0]}`;
            
            // Backend expects hourSlot as an integer
            const hourSlotInt = parseInt(form.hourSlot, 10);

            // createAppointment expects positional arguments
            const response = await createAppointment(
                Number(doctorId), 
                hourSlotInt, 
                formattedDate, 
                form.reason
            );

            if(response.status === 200) {
                setSuccess("Appointment Booked Successfully!");
                setForm({
                    appointmentDate: "",
                    hourSlot: "9",
                    reason: ""
                });
                // Optional: navigate back after a short delay
                setTimeout(() => navigate(-1), 2000);
            } else {
                setError(response.data || "Failed to book appointment");
            }
        } catch (error) {
            setError(error.response?.data || error.message || "An error occurred");
        } finally {
            setLoading(false);
        }
    }

    // Generate timeslots from 9 AM to 5 PM
    const timeSlots = [
        { value: 9, label: "9:00 AM - 10:00 AM" },
        { value: 10, label: "10:00 AM - 11:00 AM" },
        { value: 11, label: "11:00 AM - 12:00 PM" },
        { value: 12, label: "12:00 PM - 1:00 PM" },
        { value: 13, label: "1:00 PM - 2:00 PM" },
        { value: 14, label: "2:00 PM - 3:00 PM" },
        { value: 15, label: "3:00 PM - 4:00 PM" },
        { value: 16, label: "4:00 PM - 5:00 PM" },
        { value: 17, label: "5:00 PM - 6:00 PM" }
    ];

    return (
        <div style={{ backgroundColor: '#F8FAFC', minHeight: '100vh', padding: '40px 20px', display: 'flex', justifyContent: 'center', alignItems: 'flex-start', fontFamily: 'Inter, sans-serif' }}>
            <div className="form-section" style={{ width: '100%', maxWidth: '600px', marginTop: '40px' }}>
                <h2 style={{ fontSize: '24px', marginBottom: '8px', color: '#0f172a' }}>Book Appointment</h2>
                <p style={{ color: '#64748B', marginBottom: '32px' }}>Please fill out the details below to schedule your visit.</p>

                {error && <div style={{ color: "red", padding: "16px", backgroundColor: "#FEE2E2", borderRadius: "8px", marginBottom: "24px", fontWeight: "500" }}>{error}</div>}
                {success && <div style={{ color: "#166534", padding: "16px", backgroundColor: "#DCFCE7", borderRadius: "8px", marginBottom: "24px", fontWeight: "600" }}>{success}</div>}
                {loading && <div style={{ color: '#0F766E', fontWeight: '600', marginBottom: '24px' }}>Processing booking request...</div>}
                
                <form onSubmit={handleSubmit}>
                    <div className="form-grid">
                        <div className="form-group full-width">
                            <label htmlFor="doctorId">Consulting Doctor ID</label>
                            <input type="text" id="doctorId" name="doctorId" value={doctorId} readOnly disabled style={{ backgroundColor: "#f1f5f9", color: '#64748B' }}/>
                        </div>
                        
                        <div className="form-group">
                            <label htmlFor="appointmentDate">Date of Visit</label>
                            <input type="date" id="appointmentDate" name="appointmentDate" value={form.appointmentDate} onChange={onChange} required/>
                        </div>
                        
                        <div className="form-group">
                            <label htmlFor="hourSlot">Preferred Time Slot</label>
                            <select id="hourSlot" name="hourSlot" value={form.hourSlot} onChange={onChange} required>
                                {timeSlots.map(slot => (
                                    <option key={slot.value} value={slot.value}>{slot.label}</option>
                                ))}
                            </select>
                        </div>

                        <div className="form-group full-width">
                            <label htmlFor="reason">Primary Reason for Visit</label>
                            <input type="text" id="reason" name="reason" value={form.reason} onChange={onChange} required placeholder="e.g. Fever and persistent headache"/>
                        </div>
                    </div>

                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderTop: '1px solid #e2e8f0', paddingTop: '24px', marginTop: '32px' }}>
                        <button type="button" onClick={() => navigate(-1)} style={{ padding: '12px 24px', backgroundColor: 'transparent', color: '#64748B', border: 'none', fontWeight: '600', cursor: 'pointer' }}>
                            ← Go Back
                        </button>
                        <button type="submit" disabled={loading} className="btn-submit" style={{ marginTop: 0 }}>
                            Confirm Booking
                        </button>
                    </div>
                </form>
            </div>
        </div>
    )
}

export default CreateAppointment;