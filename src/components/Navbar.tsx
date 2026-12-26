import { useEffect, useRef, useState, type SubmitEvent } from "react";
import { Link, useNavigate } from "react-router";

import { CATEGORIES, CATEGORY_IDS } from "../config/categories";
import { useCart } from "../hooks/useCart";
import { useProducts } from "../hooks/useProducts";
import { useScrolled } from "../hooks/useScrolled";
import { useTheme } from "../hooks/useTheme";
import { AccountLinks } from "./AccountLinks";
import { MiniCart } from "./MiniCart";
import { FormField } from "./ui/FormField";
import { Icon } from "./ui/Icon";

import "../styles/Navbar.css";

// Lo que se puede abrir desde la barra. Un solo estado: nunca hay dos abiertos a la vez
type Panel = "menu" | "search" | "account" | "cart";

const PRODUCTS_URL = "/#productos"; // la sección del catálogo, dentro del inicio

export const Navbar = () => {
    const { theme, toggleTheme } = useTheme();
    const { count } = useCart(); // unidades en total
    const { category, changeCategory, search, changeSearch } = useProducts();
    const navigate = useNavigate();
    const isScrolled = useScrolled();

    const [openPanel, setOpenPanel] = useState<Panel | null>(null); // null: todo cerrado
    const navbarRef = useRef<HTMLElement>(null);

    const isDark = theme === "dark";

    const closePanel = () => setOpenPanel(null);

    // Abre el panel; si ya estaba abierto, lo cierra
    const togglePanel = (panel: Panel) => {
        setOpenPanel((current) => (current === panel ? null : panel));
    };

    // Con algo abierto: Escape o un clic afuera de la barra lo cierran
    useEffect(() => {
        if (!openPanel) return;

        const handleKeyDown = (event: KeyboardEvent) => {
            if (event.key === "Escape") setOpenPanel(null);
        };

        const handlePointerDown = (event: PointerEvent) => {
            if (!navbarRef.current?.contains(event.target as Node)) setOpenPanel(null);
        };

        document.addEventListener("keydown", handleKeyDown);
        document.addEventListener("pointerdown", handlePointerDown);

        return () => {
            document.removeEventListener("keydown", handleKeyDown);
            document.removeEventListener("pointerdown", handlePointerDown);
        };
    }, [openPanel]);

    // Los productos ya se filtran mientras se escribe: Enter lleva hasta ellos
    const handleSearchSubmit = (event: SubmitEvent<HTMLFormElement>) => {
        event.preventDefault();
        closePanel();
        navigate(PRODUCTS_URL);
    };

    return (
        <header
            ref={navbarRef}
            className={`navbar ${isScrolled ? "navbar--compact" : ""}`}
        >
            <div className="navbar__container">
                {/* Botón hamburguesa: no se ve en desktop */}
                <button
                    type="button"
                    className="navbar__icon-button navbar__menu-button"
                    onClick={() => togglePanel("menu")}
                    aria-expanded={openPanel === "menu"}
                    aria-controls="navbar-menu"
                    aria-label={openPanel === "menu" ? "Cerrar menú" : "Abrir menú"}
                >
                    <Icon name={openPanel === "menu" ? "close" : "menu"} />
                </button>

                {/* El logo vuelve al inicio, con todos los productos */}
                <Link
                    to="/"
                    className="navbar__brand"
                    onClick={() => {
                        closePanel();
                        changeCategory(null);
                    }}
                >
                    Morada
                </Link>

                <nav
                    id="navbar-menu"
                    className={`navbar__menu ${openPanel === "menu" ? "navbar__menu--open" : ""}`}
                    aria-label="Navegación principal"
                >
                    <ul className="navbar__links">
                        {CATEGORY_IDS.map((id) => (
                            <li key={id}>
                                <Link
                                    to={PRODUCTS_URL}
                                    className="navbar__link"
                                    aria-current={category === id ? "true" : undefined}
                                    onClick={() => {
                                        closePanel();
                                        changeCategory(id);
                                    }}
                                >
                                    {CATEGORIES[id]}
                                </Link>
                            </li>
                        ))}
                    </ul>

                    {/* En celular, la cuenta va adentro del menú */}
                    {openPanel === "menu" && (
                        <div className="navbar__menu-account">
                            <AccountLinks onSelect={closePanel} />
                        </div>
                    )}
                </nav>

                <div className="navbar__actions">
                    <button
                        type="button"
                        className="navbar__icon-button"
                        onClick={() => togglePanel("search")}
                        aria-expanded={openPanel === "search"}
                        aria-label="Buscar productos"
                    >
                        <Icon name="search" />
                    </button>

                    {/* Cuenta: solo en desktop */}
                    <div className="navbar__account">
                        <button
                            type="button"
                            className="navbar__icon-button"
                            onClick={() => togglePanel("account")}
                            aria-expanded={openPanel === "account"}
                            aria-label="Tu cuenta"
                        >
                            <Icon name="user" />
                        </button>

                        {openPanel === "account" && (
                            <div className="navbar__dropdown">
                                <AccountLinks onSelect={closePanel} />
                            </div>
                        )}
                    </div>

                    <button
                        type="button"
                        className="navbar__icon-button"
                        onClick={() => togglePanel("cart")}
                        aria-haspopup="dialog"
                        aria-label={`Carrito de compras: ${count} productos`}
                    >
                        <Icon name="bag" />
                        <span className="navbar__cart-count">{count}</span>
                    </button>

                    <button
                        type="button"
                        className="navbar__icon-button"
                        onClick={toggleTheme}
                        aria-label={isDark ? "Activar modo claro" : "Activar modo oscuro"}
                    >
                        <Icon name={isDark ? "sun" : "moon"} />
                    </button>
                </div>
            </div>

            {openPanel === "search" && (
                <form className="navbar__search" onSubmit={handleSearchSubmit}>
                    <FormField
                        id="search"
                        label="Buscar por nombre"
                        type="search"
                        value={search}
                        onChange={(event) => changeSearch(event.target.value)}
                        autoFocus // recién se abrió: se puede escribir directamente
                    />
                </form>
            )}

            {openPanel === "cart" && <MiniCart onClose={closePanel} />}
        </header>
    );
};
