import { NavLink, useNavigate } from "react-router";

import { useAuth } from "../../hooks/useAuth";

import "../../styles/navigation/AccountLinks.css";

/* Opciones de la cuenta, según quién esté usando la tienda.
   En desktop van en el menú del ícono de usuario; en celular, en el menú hamburguesa. */

interface AccountLinksProps {
    onSelect: () => void; // al elegir una opción, la Navbar cierra el menú
}

export const AccountLinks = ({ onSelect }: AccountLinksProps) => {
    const { user, isLoading, logout } = useAuth();
    const navigate = useNavigate();

    const handleLogout = async () => {
        onSelect();

        // Primero salimos de la página privada: si no, el guardia nos mandaría a /login
        navigate("/");

        try {
            await logout();
        } catch (error) {
            console.error("No se pudo cerrar la sesión:", error);
        }
    };

    // Todavía no sabemos si hay sesión: no mostramos opciones equivocadas
    if (isLoading) return <p className="account-links__message">Cargando...</p>;

    if (!user) {
        return (
            <ul className="account-links">
                <li>
                    <NavLink to="/login" className="account-links__item" onClick={onSelect}>
                        Entrá
                    </NavLink>
                </li>
                <li>
                    <NavLink to="/register" className="account-links__item" onClick={onSelect}>
                        Registrate
                    </NavLink>
                </li>
            </ul>
        );
    }

    return (
        <ul className="account-links">
            <li>
                <NavLink to="/orders" className="account-links__item" onClick={onSelect}>
                    Mis órdenes
                </NavLink>
            </li>

            {/* Solo admin. Ocultar el link no protege la ruta */}
            {user.role === "admin" && (
                <li>
                    <NavLink to="/admin" className="account-links__item" onClick={onSelect}>
                        Panel admin
                    </NavLink>
                </li>
            )}

            {/* Es un botón porque hace una acción, no navega */}
            <li>
                <button type="button" className="account-links__item" onClick={handleLogout}>
                    Cerrar sesión
                </button>
            </li>
        </ul>
    );
};
