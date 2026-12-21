import { PageHeader } from "../../components/ui/PageHeader";

import "../../styles/Page.css";

/* Gestión de productos: la ruta es /admin/products */

export const AdminProductsPage = () => {
    return (
        <section className="page">
            <PageHeader title="Productos" />

            <p className="page__text">
                En la Fase 5 vamos a agregar el CRUD de productos y la subida de imágenes.
            </p>
        </section>
    );
};
