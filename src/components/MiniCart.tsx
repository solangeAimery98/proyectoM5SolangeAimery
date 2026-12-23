import { useAuth } from "../hooks/useAuth";
import { useCart } from "../hooks/useCart";
import { Button } from "./ui/Button";
import { ButtonLink } from "./ui/ButtonLink";

import "../styles/MiniCart.css";

/* Resumen del carrito que se abre desde la Navbar (solo desktop).
   Es para mirar: las cantidades se cambian en la página /cart. */

interface MiniCartProps {
    onClose: () => void;
}

export const MiniCart = ({ onClose }: MiniCartProps) => {
    const { user } = useAuth();
    const { items, total, isLoading, error } = useCart();

    // Qué decir cuando no hay productos para mostrar
    let message = "Tu carrito está vacío";
    if (!user) message = "Iniciá sesión para ver tu carrito";
    if (isLoading) message = "Cargando carrito...";
    if (error) message = error;

    const hasItems = items.length > 0 && !error;

    return (
        <section className="mini-cart" aria-label="Resumen del carrito">
            <div className="mini-cart__header">
                <h2 className="mini-cart__title">Tu carrito</h2>

                <Button
                    variant="ghost"
                    size="sm"
                    onClick={onClose}
                    aria-label="Cerrar resumen del carrito"
                >
                    ✕
                </Button>
            </div>

            {hasItems ? (
                <>
                    <ul className="mini-cart__list">
                        {items.map(({ product, quantity }) => (
                            <li key={product.id} className="mini-cart__item">
                                <div className="mini-cart__image-container">
                                    {product.image && (
                                        <img
                                            src={product.image}
                                            alt="" // decorativa: el nombre está al lado
                                            className="mini-cart__image"
                                        />
                                    )}
                                </div>

                                <div>
                                    <p className="mini-cart__name">{product.name}</p>
                                    <p className="mini-cart__detail">
                                        {quantity} × ${product.price.toLocaleString("es-AR")}
                                    </p>
                                </div>
                            </li>
                        ))}
                    </ul>

                    <p className="mini-cart__total">
                        Total: ${total.toLocaleString("es-AR")}
                    </p>
                </>
            ) : (
                <p className="mini-cart__detail">{message}</p>
            )}

            <ButtonLink to="/cart" size="sm" fullWidth onClick={onClose}>
                Ver carrito
            </ButtonLink>
        </section>
    );
};
