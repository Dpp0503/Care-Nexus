import {useState, useEffect} from "react"
import {useDispatch, useSelector} from "react-redux"
import {useNavigate} from "react-router-dom"
import {authLoading, authSuccess, authFail} from "../../slice/authSlice.js"
import {loginAPI} from "../../axios/login.js"
import { setAdmin } from "../../slice/adminSlice.js"

export const LoginComponent = () => {
    const dispatch = useDispatch();
    const navigate = useNavigate();

    const [username, setUsername] = useState("")
    const [password, setPassword] = useState("")
    const {isAuthenticated, roles, isLoading} = useSelector((state)=>state.auth)
    const [error, setError] = useState(null);
    const authId = useSelector((state) => state.auth.userId);

    function checkRole()
    {
         if(roles.includes("ADMIN"))
        {

            console.log("Admin logged in");

            dispatch(setAdmin({id: authId, username: username}));
            navigate("/home/admin");
        }
        else if(roles.includes("DOCTOR"))
        {
            navigate("/home/doctor");
        }
        else if(roles.includes("PATIENT"))
        {
            navigate("/home/patient");
        }
    }

    useEffect(() => {
        if(isAuthenticated)
        {
            checkRole( );
        }
    }, [isAuthenticated])


    let res;
    const handleLogin = async (e) => {
        e.preventDefault();
        dispatch(authLoading());
        try {
            
            const response = await loginAPI(username, password);
            res = response.data;
            if(res.token !== null)
            {
                console.log("Login successful")
                localStorage.setItem("jwt_token", res.token);
                dispatch(authSuccess(res));
            }
            else
            {
                console.log("Login failed")
                dispatch(authFail("Login failed"));
            }
            
        } catch (error) {
            console.error("Error in Login Component: ", error.message);
            setError(error.message);
            dispatch(authFail(error.message));
        }
    }

    return (
    <div>
        <h2 className="text-2xl font-bold">Login Form</h2>
        {isLoading && <div>Loading...</div>}
        {!isLoading && error && <div className="text-red-500">{error}</div>}
        {!isLoading && !error && 
        <div className="p-4">
            <form onSubmit={handleLogin}>
            <input type="text" placeholder="Username" value={username} onChange={(e) => setUsername(e.target.value)} />
            <input type="password" placeholder="Password" value={password} onChange={(e) => setPassword(e.target.value)} />
            <button type="submit">Login</button>
        </form>
        </div>
        }
    </div>    
    )

}   