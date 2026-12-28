import { Link } from "react-router";

import { CATEGORIES, CATEGORY_IDS } from "../../config/categories";
import { useAuth } from "../../hooks/useAuth";
import { useTheme } from "../../hooks/useTheme";
import { CategoryLink } from "./CategoryLink";
import { Logo } from "./Logo";

import "../../styles/navigation/Footer.css";

/* Pie de página de la tienda: accesos a las categorías y a la cuenta, y la firma */

export const Footer = () => {
    const { user } = useAuth();
    const { theme } = useTheme();

    // Cada modo tiene su firma, para que contraste con el fondo
    const signature =
        theme === "dark" ? "/firma/firma-rosa.webp" : "/firma/firma-bordo.webp";

    return (
        <footer className="footer">
            <div className="arches" />

            <div className="footer__content">
                <div>
                    <Link to="/" className="footer__brand">
                        <Logo className="footer__logo" />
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

            <div className="footer__bottom">
                <p className="footer__made-by">
                    Hecho con{" "}
                    <span role="img" aria-label="amor">
                        ♥
                    </span>{" "}
                    por
                </p>

                <img
                    src={signature}
                    alt="Solange Aimery"
                    className="footer__signature"
                    width={480}
                    height={100}
                />

                <p className="footer__note">
                    © 2026 Morada · Proyecto de estudio, las compras son de prueba.
                </p>
            </div>
        </footer>
    );
};
