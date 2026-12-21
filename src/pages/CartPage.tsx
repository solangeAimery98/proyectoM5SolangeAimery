import { PageHeader } from "../components/ui/PageHeader";

import "../styles/Page.css";

/* Carrito de compras: la ruta es /cart */

export const CartPage = () => {
    return (
        <section className="page">
            <PageHeader title="Tu carrito" />

            <p className="page__text">
                En la Fase 3 vamos a mostrar acá los productos del carrito.
            </p>
        </section>
    );
};
