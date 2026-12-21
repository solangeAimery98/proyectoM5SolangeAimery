import { PageHeader } from "../../components/ui/PageHeader";

import "../../styles/Page.css";

/* Gestión de órdenes: la ruta es /admin/orders */

export const AdminOrdersPage = () => {
    return (
        <section className="page">
            <PageHeader title="Órdenes" />

            <p className="page__text">
                En la Fase 5 vamos a listar todas las órdenes, filtrarlas por estado y
                cambiar su estado.
            </p>
        </section>
    );
};
