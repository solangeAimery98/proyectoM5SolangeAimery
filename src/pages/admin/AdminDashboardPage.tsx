import "../../styles/Page.css";

/* Portada del panel admin: la ruta es /admin (ruta index) */

export const AdminDashboardPage = () => {
    return (
        <section className="page">
            <h1 className="page__title">Dashboard</h1>

            <p className="page__text">
                Bienvenida al panel de administración. Desde el menú podés gestionar
                productos y órdenes.
            </p>
        </section>
    );
};
