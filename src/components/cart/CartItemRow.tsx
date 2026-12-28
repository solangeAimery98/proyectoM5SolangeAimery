import { useCart } from "../../hooks/useCart";
import type { CartItem } from "../../types/CartItem";
import { formatPrice } from "../../utils/format";
import { Button } from "../ui/Button";

import "../../styles/cart/CartItemRow.css";

/* Una fila de la página del carrito: producto, cantidad y subtotal */

interface CartItemRowProps {
    item: CartItem;
}

export const CartItemRow = ({ item }: CartItemRowProps) => {
    const { updateQuantity, removeFromCart } = useCart();
    const { product, quantity } = item;

    const subtotal = product.price * quantity;

    return (
        <li className="cart-item">
            <div className="cart-item__image-container">
                {product.image && (
                    <img
                        src={product.image}
                        alt={product.name}
                        className="cart-item__image"
                    />
                )}
            </div>

            <div className="cart-item__info">
                <h2 className="cart-item__name">{product.name}</h2>
                <p className="cart-item__price">
                    {formatPrice(product.price)} por unidad
                </p>

                <div className="cart-item__actions">
                    <Button
                        variant="secondary"
                        className="cart-item__quantity-button"
                        onClick={() => updateQuantity(product.id, quantity - 1)}
                        disabled={quantity === 1}
                        aria-label={`Quitar una unidad de ${product.name}`}
                    >
                        −
                    </Button>

                    <span className="cart-item__quantity">{quantity}</span>

                    <Button
                        variant="secondary"
                        className="cart-item__quantity-button"
                        onClick={() => updateQuantity(product.id, quantity + 1)}
                        disabled={quantity >= product.stock}
                        aria-label={`Sumar una unidad de ${product.name}`}
                    >
                        +
                    </Button>

                    <Button
                        variant="ghost"
                        onClick={() => removeFromCart(product.id)}
                        aria-label={`Eliminar ${product.name} del carrito`}
                    >
                        Eliminar
                    </Button>
                </div>
            </div>

            <p className="cart-item__subtotal">
                {formatPrice(subtotal)}
            </p>
        </li>
    );
};
