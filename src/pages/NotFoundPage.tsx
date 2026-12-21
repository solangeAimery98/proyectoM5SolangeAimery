import { Link } from "react-router";

import "../styles/NotFoundPage.css";

/* Página 404: se muestra cuando ninguna ruta coincide con la URL */

export const NotFoundPage = () => {
    return (
        <section className="not-found">
            <span className="not-found__code">404</span>

            <h1 className="not-found__title">Página no encontrada</h1>

            <p className="not-found__text">
                La página que buscás no existe o fue movida.
            </p>

            {/* Link navega sin recargar la página */}
            <Link to="/" className="not-found__link">
                Volver a la tienda
            </Link>
        </section>
    );
};
