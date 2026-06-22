import { useDispatch } from "react-redux"
import { useNavigate } from "react-router-dom"
import { logout } from "../../slice/authSlice"
import { useEffect } from "react"

export const Logout = () => {
    const dispatch = useDispatch()
    const navigate = useNavigate()
    
    useEffect(() => {
        const handleLogout = () => {
            dispatch(logout())
            localStorage.removeItem("jwt_token")
            localStorage.removeItem("token")
            localStorage.removeItem("id")
            localStorage.removeItem("username")
            navigate("/login")
        }
        handleLogout()
    }, [dispatch, navigate])

    return null;
}

export default Logout;