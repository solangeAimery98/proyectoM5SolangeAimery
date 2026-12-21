import "../../styles/Page.css";

/* Gestión de órdenes: la ruta es /admin/orders */

export const AdminOrdersPage = () => {
    return (
        <section className="page">
            <h1 className="page__title">Órdenes</h1>

            <p className="page__text">
                En la Fase 5 vamos a listar todas las órdenes, filtrarlas por estado y
                cambiar su estado.
            </p>
        </section>
    );
};
