import { Link } from "react-router";

import { CATEGORIES, CATEGORY_IDS } from "../config/categories";
import { useAuth } from "../hooks/useAuth";
import { CategoryLink } from "./CategoryLink";

import "../styles/Footer.css";

/* Pie de página de la tienda: accesos a las categorías y a la cuenta */

export const Footer = () => {
    const { user } = useAuth();

    return (
        <footer className="footer">
            <div className="arches" />

            <div className="footer__content">
                <div>
                    <Link to="/" className="footer__brand">
                        Morada
                    </Link>
                    <p className="footer__text">Muebles y objetos para tu casa.</p>
                </div>

                <nav aria-label="Categorías">
                    <h2 className="footer__title">Productos</h2>
                    <ul className="footer__links">
                        {CATEGORY_IDS.map((id) => (
                            <li key={id}>
                                <CategoryLink category={id} className="footer__link">
                                    {CATEGORIES[id]}
                                </CategoryLink>
                            </li>
                        ))}
                    </ul>
                </nav>

                <nav aria-label="Cuenta">
                    <h2 className="footer__title">Tu cuenta</h2>
                    <ul className="footer__links">
                        <li>
                            <Link to="/cart" className="footer__link">
                                Carrito
                            </Link>
                        </li>
                        <li>
                            {user ? (
                                <Link to="/orders" className="footer__link">
                                    Mis órdenes
                                </Link>
                            ) : (
                                <Link to="/login" className="footer__link">
                                    Iniciar sesión
                                </Link>
                            )}
                        </li>
                    </ul>
                </nav>
            </div>

            <p className="footer__note">
                Proyecto de estudio de Solange Aimery. Las compras son de prueba.
            </p>
        </footer>
    );
};
