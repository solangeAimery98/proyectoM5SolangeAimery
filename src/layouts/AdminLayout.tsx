import { Link, NavLink, Outlet } from "react-router";

import "../styles/AdminLayout.css";

/* Layout del panel de administración: diferenciado del layout de la tienda.
   Fase 2: este layout va a quedar protegido para que solo entren admins. */

export const AdminLayout = () => {
    return (
        <div className="admin-layout">
            <aside className="admin-layout__sidebar">
                <div className="admin-layout__header">
                    <span className="admin-layout__badge">Admin</span>
                    <span className="admin-layout__title">Panel de administración</span>
                </div>

                <nav className="admin-nav" aria-label="Navegación del panel">
                    {/* end: Dashboard solo se activa en /admin exacto, no en /admin/products */}
                    <NavLink to="/admin" end className="admin-nav__link">
                        Dashboard
                    </NavLink>

                    <NavLink to="/admin/products" className="admin-nav__link">
                        Productos
                    </NavLink>

                    <NavLink to="/admin/orders" className="admin-nav__link">
                        Órdenes
                    </NavLink>
                </nav>

                <Link to="/" className="admin-layout__back">
                    ← Volver a la tienda
                </Link>
            </aside>

            <main className="admin-layout__content">
                {/* Outlet: acá se muestra la página admin que coincide con la URL */}
                <Outlet />
            </main>
        </div>
    );
};
