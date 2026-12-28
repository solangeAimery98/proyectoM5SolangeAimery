import { Navigate, Outlet, useLocation } from "react-router";

import { useAuth } from "../../hooks/useAuth";
import type { UserRole } from "../../types/User";
import { Spinner } from "../ui/Spinner";

/* Guardia de rutas privadas: exige sesión y, si se pide, un rol.
   Mejora la experiencia, pero no reemplaza a las reglas de Firestore,
   que son las que protegen los datos. */

interface ProtectedRouteProps {
    requiredRole?: UserRole;
}

export const ProtectedRoute = ({ requiredRole }: ProtectedRouteProps) => {
    const { user, isLoading } = useAuth();
    const location = useLocation();

    // Todavía no sabemos si hay sesión: esperamos antes de decidir
    if (isLoading) return <Spinner label="Verificando sesión..." />;

    if (!user) {
        // from: recuerda qué página quería ver, para volver después del login
        return (
            <Navigate to="/login" replace state={{ from: location.pathname }} />
        );
    }

    if (requiredRole && user.role !== requiredRole) {
        return <Navigate to="/" replace />;
    }

    return <Outlet />;
};
