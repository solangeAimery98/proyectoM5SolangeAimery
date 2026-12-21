import { Outlet } from "react-router";

import { Navbar } from "../components/Navbar";

import "../styles/MainLayout.css";

/* Layout de la tienda (cliente): Navbar fija + espacio para la página actual */

export const MainLayout = () => {
    return (
        <div className="main-layout">
            <Navbar />

            <main className="main-layout__content">
                {/* Outlet: acá React Router coloca la página hija que coincide con la URL */}
                <Outlet />
            </main>
        </div>
    );
};
