import { PageHeader } from "../../components/ui/PageHeader";

import "../../styles/Page.css";

/* Portada del panel admin: la ruta es /admin (ruta index) */

export const AdminDashboardPage = () => {
    return (
        <section className="page">
            <PageHeader title="Dashboard" />

            <p className="page__text">
                Bienvenida al panel de administración. Desde el menú podés gestionar
                productos y órdenes.
            </p>
        </section>
    );
};
