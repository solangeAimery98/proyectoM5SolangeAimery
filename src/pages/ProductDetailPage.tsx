import { useParams } from "react-router";

import "../styles/Page.css";

/* Detalle de producto: la ruta es /products/:id */

export const ProductDetailPage = () => {
    // useParams lee los parámetros dinámicos de la URL.
    // id es string | undefined: TypeScript (strict) nos obliga a contemplar que no exista.
    const { id } = useParams();

    return (
        <section className="page">
            <h1 className="page__title">Detalle del producto</h1>

            <p className="page__text">
                Producto: <span className="page__highlight">{id}</span>
            </p>

            <p className="page__text">
                En la Fase 3 vamos a traer este producto desde Firestore.
            </p>
        </section>
    );
};
