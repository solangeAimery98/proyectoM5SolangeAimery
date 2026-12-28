import { useEffect } from "react";
import { Outlet, useLocation, useNavigationType } from "react-router";

import { Footer } from "../components/navigation/Footer";
import { Navbar } from "../components/navigation/Navbar";
import { useAuth } from "../hooks/useAuth";

import "../styles/navigation/MainLayout.css";

/* Layout de la tienda (cliente): Navbar fija, la página actual y el Footer */

export const MainLayout = () => {
    const { error } = useAuth();
    const { pathname, hash } = useLocation();
    const navigationType = useNavigationType();

    // Cada página nueva se abre desde arriba. Excepciones:
    // - con #sección, la página se encarga de ir hasta ahí
    // - POP es el botón "atrás": el navegador vuelve a donde estábamos
    useEffect(() => {
        if (hash || navigationType === "POP") return;

        window.scrollTo({ top: 0, behavior: "instant" });
    }, [pathname, hash, navigationType]);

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

            <Footer />
        </div>
    );
};
