import { useSelector } from "react-redux";
import { Navigate, Outlet } from "react-router-dom";

export const ProtectedRoute = ({allowedRoles}) => {
    const {isAuthenticated, roles} = useSelector((state) => state.auth)

    const hasRole = allowedRoles.some((role) => roles.includes(role));
    return (
        isAuthenticated && hasRole ? <Outlet /> : <Navigate to="/login" />
    )
}