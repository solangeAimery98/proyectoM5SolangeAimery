import { useParams } from "react-router";

import { PageHeader } from "../components/ui/PageHeader";

import "../styles/Page.css";

/* Detalle de una orden: la ruta es /orders/:id */

export const OrderDetailPage = () => {
    // Mismo patrón que ProductDetailPage: el id viene de la URL.
    const { id } = useParams();

    return (
        <section className="page">
            <PageHeader title="Detalle de la orden" />

            <p className="page__text">
                Orden: <span className="page__highlight">{id}</span>
            </p>

            <p className="page__text">
                En la Fase 4 vamos a traer esta orden desde Firestore.
            </p>
        </section>
    );
};
