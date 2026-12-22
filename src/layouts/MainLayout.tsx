import { Outlet } from "react-router";

import { Navbar } from "../components/Navbar";
import { useAuth } from "../hooks/useAuth";

import "../styles/MainLayout.css";

/* Layout de la tienda (cliente): Navbar fija + espacio para la página actual */

export const MainLayout = () => {
    const { error } = useAuth();

    return (
        <div className="main-layout">
            <Navbar />

            {/* Aviso si hay una sesión abierta pero no se pudo leer la ficha */}
            {error && (
                <p className="main-layout__alert" role="alert">
                    {error}
                </p>
            )}

            <main className="main-layout__content">
                {/* Outlet: acá React Router coloca la página hija que coincide con la URL */}
                <Outlet />
            </main>
        </div>
    );
};
