import { useEffect, useRef } from "react";

import { useAuth } from "../hooks/useAuth";
import { useCart } from "../hooks/useCart";
import { formatPrice } from "../utils/format";
import { Button } from "./ui/Button";
import { ButtonLink } from "./ui/ButtonLink";
import { Icon } from "./ui/Icon";

import "../styles/MiniCart.css";

/* Resumen del carrito: un panel que entra desde la derecha.
   Es para mirar: las cantidades se cambian en la página /cart.
   Usa <dialog>, igual que ConfirmDialog: ya resuelve Escape, el foco y tapar la página. */

interface MiniCartProps {
    onClose: () => void;
}

export const MiniCart = ({ onClose }: MiniCartProps) => {
    const { user } = useAuth();
    const { items, total, isLoading, error } = useCart();
    const dialogRef = useRef<HTMLDialogElement>(null);

    useEffect(() => {
        const dialog = dialogRef.current;

        dialog?.showModal();

        return () => dialog?.close();
    }, []); // solo al aparecer

    // Qué decir cuando no hay productos para mostrar
    let message = "Tu carrito está vacío";
    if (!user) message = "Iniciá sesión para ver tu carrito";
    if (isLoading) message = "Cargando carrito...";
    if (error) message = error;

    const hasItems = items.length > 0 && !error;

    return (
        <dialog
            ref={dialogRef}
            className="mini-cart"
            aria-label="Resumen del carrito"
            onCancel={onClose} // tecla Escape
            // El contenido cubre todo el panel: si el clic es en el dialog, fue afuera
            onClick={(event) => {
                if (event.target === dialogRef.current) onClose();
            }}
        >
            <div className="mini-cart__content">
                <div className="mini-cart__header">
                    <h2 className="mini-cart__title">Tu carrito</h2>

                    <Button
                        variant="ghost"
                        size="sm"
                        onClick={onClose}
                        aria-label="Cerrar resumen del carrito"
                    >
                        <Icon name="close" />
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
                                            {quantity} × {formatPrice(product.price)}
                                        </p>
                                    </div>
                                </li>
                            ))}
                        </ul>

                        <p className="mini-cart__total">
                            Total: {formatPrice(total)}
                        </p>
                    </>
                ) : (
                    <p className="mini-cart__detail">{message}</p>
                )}

                <ButtonLink to="/cart" fullWidth onClick={onClose}>
                    Ver carrito
                </ButtonLink>
            </div>
        </dialog>
    );
};
