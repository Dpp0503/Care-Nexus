import { registerAPI } from "../../axios/register.js";
import { useState } from "react";
import { useNavigate } from "react-router-dom";

export const RegistrationComponent = () => { 
    const [userName, setUserName] = useState("");
    const [password, setPassword] = useState("");
    const [isButtonEnabled, setIsButtonEnabled] = useState(false);
    const [error, setError] = useState("");
    const [isLoading, setIsLoading] = useState(false);

    const navigate = useNavigate();

    const handleUserNameChange = (e) => {
        setUserName(e.target.value);
        if(e.target.value.length > 5) {
            setIsButtonEnabled(true);
            setError("")
        }
        else{
            setError("Username must be at least 5 characters long");
            setIsButtonEnabled(false);
        }
    }

    const handlePassword = (e) => {
        setPassword(e.target.value);
        if(e.target.value.length > 8 && e.target.value.length < 15 && /[A-Z]/.test(e.target.value) && /[a-z]/.test(e.target.value) && /[0-9]/.test(e.target.value)) {
            setIsButtonEnabled(true);
            setError("");
        }
        else{
            setError("Password must be between 8 and 15 characters long and must contain at least one uppercase letter, one lowercase letter, and one number");
            setIsButtonEnabled(false);
        }
    }

    const onsubmit = async() => {
        try 
        {
            setIsLoading(true);
            const response = await registerAPI(userName, password, ["PATIENT"]);
            const res = response.data;
            if(res.userId !== null)
            {
                navigate("/login")
            }
            else
            {
                setError("Registration failed: UserName Already exists try new one");
            }
        }
        catch(error)
        {
            console.error("Error in Registration Component: ", error.message);
            setError(error.message);
        }
        finally {
            setIsLoading(false);
        }
    }
    return (
        <div>
            <h2>Registration Form</h2>
        {isLoading && <div>Loading...</div>}
        {!isLoading && error && <div className="text-red-500">{error}</div>}
        {!isLoading && 
        <form action={onsubmit}>
            <input type="text" placeholder="Username" value={userName} onChange={handleUserNameChange}/>
            <input type="password" placeholder="Password" value={password} onChange={handlePassword}/>
            <button type="submit" disabled={!isButtonEnabled} >Register</button>
        </form>
        }
        </div>
    )
}

export default RegistrationComponent;