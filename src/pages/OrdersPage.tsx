import { PageHeader } from "../components/ui/PageHeader";

import "../styles/Page.css";

/* Historial de órdenes del usuario: la ruta es /orders */

export const OrdersPage = () => {
    return (
        <section className="page">
            <PageHeader title="Mis órdenes" />

            <p className="page__text">
                En la Fase 4 vamos a mostrar acá el historial de compras.
            </p>
        </section>
    );
};
