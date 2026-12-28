import { Navigate, Outlet, useLocation } from "react-router";

import { useAuth } from "../../hooks/useAuth";
import { Spinner } from "../ui/Spinner";

/* Guardia de /login y /register: solo para quienes no iniciaron sesión.
   También redirige después de un login exitoso, porque ahí user deja de ser null. */

export const GuestRoute = () => {
    const { user, isLoading } = useAuth();
    const location = useLocation();

    if (isLoading) return <Spinner label="Verificando sesión..." />;

    if (user) {
        // Vuelve a la página que quería ver; si no había ninguna, al inicio
        return <Navigate to={location.state?.from ?? "/"} replace />;
    }

    return <Outlet />;
};
