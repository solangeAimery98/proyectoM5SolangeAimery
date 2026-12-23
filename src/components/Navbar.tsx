import { useState } from "react";
import { Link, NavLink, useNavigate } from "react-router";

import { useAuth } from "../hooks/useAuth";
import { useCart } from "../hooks/useCart";
import { useTheme } from "../hooks/useTheme";
import { MiniCart } from "./MiniCart";
import "../styles/Navbar.css";

export const Navbar = () => {
    const { theme, toggleTheme } = useTheme();
    const { user, isLoading, logout } = useAuth();
    const { count } = useCart(); // unidades en total
    const navigate = useNavigate();

    // Estado local: solo la Navbar necesita saber si el menú mobile está abierto
    const [isMenuOpen, setIsMenuOpen] = useState(false);
    const [isCartOpen, setIsCartOpen] = useState(false); // mini carrito (desktop)

    const isDark = theme === "dark";

    const toggleMenu = () => {
        setIsMenuOpen((currentValue) => !currentValue);
    };

    const toggleCart = () => {
        setIsCartOpen((currentValue) => !currentValue);
    };

    // Al navegar cerramos el menú y el mini carrito para que no tapen la página nueva
    const closeMenu = () => {
        setIsMenuOpen(false);
        setIsCartOpen(false);
    };

    const handleLogout = async () => {
        closeMenu();

        // Primero salimos de la página privada: si no, el guardia nos mandaría a /login
        navigate("/");

        try {
            await logout();
        } catch (error) {
            console.error("No se pudo cerrar la sesión:", error);
        }
    };

    // Mismo dibujo para el link (celular) y el botón (desktop)
    const cartLabel = `Carrito de compras: ${count} productos`;
    const cartIcon = (
        <>
            <svg
                xmlns="http://www.w3.org/2000/svg"
                width="23"
                height="23"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.8"
                strokeLinecap="round"
                strokeLinejoin="round"
            >
                <circle cx="9" cy="21" r="1" />
                <circle cx="20" cy="21" r="1" />
                <path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6" />
            </svg>

            <span className="navbar__cart-count">
                {count}
            </span>
        </>
    );

    return (
        <header className="navbar">
            <div className="navbar__container">

                {/* Botón hamburguesa: solo se ve en celular */}
                <button
                    type="button"
                    className="navbar__menu-button"
                    onClick={toggleMenu}
                    aria-expanded={isMenuOpen}
                    aria-controls="navbar-menu"
                    aria-label={isMenuOpen ? "Cerrar menú" : "Abrir menú"}
                >
                    {isMenuOpen ? (
                        // Ícono X
                        <svg
                            xmlns="http://www.w3.org/2000/svg"
                            width="22"
                            height="22"
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="2"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                        >
                            <path d="M18 6 6 18" />
                            <path d="m6 6 12 12" />
                        </svg>
                    ) : (
                        // Ícono hamburguesa
                        <svg
                            xmlns="http://www.w3.org/2000/svg"
                            width="22"
                            height="22"
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="2"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                        >
                            <path d="M4 6h16" />
                            <path d="M4 12h16" />
                            <path d="M4 18h16" />
                        </svg>
                    )}
                </button>

                {/* Logo: Link navega al inicio sin recargar la página */}
                <Link to="/" className="navbar__brand" onClick={closeMenu}>
                    <div className="navbar__logo">
                        SA
                    </div>

                    <span className="navbar__brand-name">
                        Solange Aimery
                    </span>
                </Link>

                {/* Navegación principal: NavLink agrega la clase "active" a la sección actual */}
                <nav
                    id="navbar-menu"
                    className={`navbar__menu ${isMenuOpen ? "navbar__menu--open" : ""}`}
                    aria-label="Navegación principal"
                >
                    <ul className="navbar__links">
                        <li>
                            {/* end: solo está activo en "/" exacto */}
                            <NavLink to="/" end className="navbar__link" onClick={closeMenu}>
                                Inicio
                            </NavLink>
                        </li>

                        {/* Con sesión iniciada (cliente o admin) */}
                        {user && (
                            <li>
                                <NavLink to="/orders" className="navbar__link" onClick={closeMenu}>
                                    Mis órdenes
                                </NavLink>
                            </li>
                        )}

                        {/* Solo admin. Ocultar el link no protege la ruta */}
                        {user?.role === "admin" && (
                            <li>
                                <NavLink to="/admin" className="navbar__link" onClick={closeMenu}>
                                    Panel admin
                                </NavLink>
                            </li>
                        )}

                        {/* Es un botón porque hace una acción, no navega */}
                        {user && (
                            <li>
                                <button
                                    type="button"
                                    className="navbar__link navbar__link--button"
                                    onClick={handleLogout}
                                >
                                    Cerrar sesión
                                </button>
                            </li>
                        )}

                        {/* Visitante: esperamos a isLoading para no mostrarlo por error */}
                        {!isLoading && !user && (
                            <li>
                                <NavLink to="/login" className="navbar__link" onClick={closeMenu}>
                                    Iniciar sesión
                                </NavLink>
                            </li>
                        )}
                    </ul>
                </nav>

                {/* Acciones */}
                <div className="navbar__actions">

                    {/* Carrito en celular: link directo a la página */}
                    <NavLink
                        to="/cart"
                        className="navbar__cart-button navbar__cart-button--mobile"
                        onClick={closeMenu}
                        aria-label={cartLabel}
                    >
                        {cartIcon}
                    </NavLink>

                    {/* Carrito en desktop: botón que abre el resumen */}
                    <div className="navbar__cart-desktop">
                        <button
                            type="button"
                            className="navbar__cart-button"
                            onClick={toggleCart}
                            aria-expanded={isCartOpen}
                            aria-label={cartLabel}
                        >
                            {cartIcon}
                        </button>

                        {isCartOpen && <MiniCart onClose={closeMenu} />}
                    </div>

                    {/* Selector de tema: es un botón porque hace una acción en la misma página */}
                    <button
                        type="button"
                        className="navbar__theme-button"
                        onClick={toggleTheme}
                        aria-label={
                            isDark
                                ? "Activar modo claro"
                                : "Activar modo oscuro"
                        }
                        aria-pressed={isDark}
                        title={isDark ? "Modo claro" : "Modo oscuro"}
                    >
                        {isDark ? (
                            // Sol
                            <svg
                                xmlns="http://www.w3.org/2000/svg"
                                width="22"
                                height="22"
                                viewBox="0 0 24 24"
                                fill="none"
                                stroke="currentColor"
                                strokeWidth="2"
                                strokeLinecap="round"
                                strokeLinejoin="round"
                            >
                                <circle cx="12" cy="12" r="4" />
                                <path d="M12 2v2" />
                                <path d="M12 20v2" />
                                <path d="m4.93 4.93 1.42 1.42" />
                                <path d="m17.65 17.65 1.42 1.42" />
                                <path d="M2 12h2" />
                                <path d="M20 12h2" />
                                <path d="m6.35 17.65-1.42 1.42" />
                                <path d="m19.07 4.93-1.42 1.42" />
                            </svg>
                        ) : (
                            // Luna
                            <svg
                                xmlns="http://www.w3.org/2000/svg"
                                width="22"
                                height="22"
                                viewBox="0 0 24 24"
                                fill="none"
                                stroke="currentColor"
                                strokeWidth="2"
                                strokeLinecap="round"
                                strokeLinejoin="round"
                            >
                                <path d="M20.985 12.486a9 9 0 1 1-9.473-9.472c.405-.022.617.46.402.803a6.5 6.5 0 0 0 8.268 8.268c.344-.215.825-.003.803.401" />
                            </svg>
                        )}
                    </button>

                </div>
            </div>
        </header>
    );
};
