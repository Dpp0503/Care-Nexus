import { useState } from "react";
import setSalary from "../../../axios/Salary/setSalary";

const SetSalaryModal = ({ doctor, currentSalary, onClose, onSuccess }) => {
    const [form, setForm] = useState({
        salary: currentSalary?.salary || "",
        startDate: currentSalary?.startDate || "",
        endDate: currentSalary?.endDate || ""
    });
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");

    const onChange = (e) => {
        setForm({...form, [e.target.name]: e.target.value});
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            setLoading(true);
            const payload = {
                ...form,
                salary: parseFloat(form.salary)
            };
            await setSalary(doctor.id, payload);
            onSuccess();
        } catch (err) {
            const errorData = err.response?.data;
            const errorMsg = typeof errorData === 'string' ? errorData : (errorData?.message || err.message || "An error occurred");
            setError(errorMsg);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div style={{
            position: "fixed", top: 0, left: 0, right: 0, bottom: 0, 
            backgroundColor: "rgba(0,0,0,0.5)", display: "flex", 
            justifyContent: "center", alignItems: "center", zIndex: 1000
        }}>
            <div style={{
                backgroundColor: "white", padding: "20px", borderRadius: "8px", 
                width: "400px", maxWidth: "90%"
            }}>
                <h3 style={{ marginTop: 0 }}>Set Salary for Dr. {doctor.name}</h3>
                {error && <div style={{ color: "red", marginBottom: "10px", fontSize: "0.9em" }}>{error}</div>}
                
                <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: "15px" }}>
                    <div>
                        <label style={{ display: "block", marginBottom: "5px", fontWeight: "bold" }}>Amount (₹)</label>
                        <input 
                            type="number" 
                            name="salary" 
                            value={form.salary} 
                            onChange={onChange} 
                            required 
                            min="0"
                            style={{ width: "100%", padding: "8px", borderRadius: "4px", border: "1px solid #ccc" }}
                        />
                    </div>
                    
                    <div>
                        <label style={{ display: "block", marginBottom: "5px", fontWeight: "bold" }}>Start Date</label>
                        <input 
                            type="date" 
                            name="startDate" 
                            value={form.startDate} 
                            onChange={onChange} 
                            required 
                            style={{ width: "100%", padding: "8px", borderRadius: "4px", border: "1px solid #ccc" }}
                        />
                    </div>

                    <div>
                        <label style={{ display: "block", marginBottom: "5px", fontWeight: "bold" }}>End Date</label>
                        <input 
                            type="date" 
                            name="endDate" 
                            value={form.endDate} 
                            onChange={onChange} 
                            required 
                            style={{ width: "100%", padding: "8px", borderRadius: "4px", border: "1px solid #ccc" }}
                        />
                    </div>

                    <div style={{ display: "flex", gap: "10px", marginTop: "10px" }}>
                        <button type="submit" disabled={loading} style={{
                            flex: 1, padding: "10px", backgroundColor: "#007bff", color: "white", 
                            border: "none", borderRadius: "4px", cursor: "pointer"
                        }}>
                            {loading ? "Saving..." : "Save Salary"}
                        </button>
                        <button type="button" onClick={onClose} style={{
                            flex: 1, padding: "10px", backgroundColor: "#ccc", color: "#333", 
                            border: "none", borderRadius: "4px", cursor: "pointer"
                        }}>
                            Cancel
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default SetSalaryModal;
