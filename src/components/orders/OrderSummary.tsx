import type { OrderItem } from "../../types/Order";
import { formatPrice } from "../../utils/format";

import "../../styles/orders/OrderSummary.css";

/* Lista de productos de una compra, con su total. Solo dibuja.
   Lo usan CheckoutPage (antes de comprar) y OrderDetailPage (después). */

interface OrderSummaryProps {
    items: OrderItem[];
    total: number;
}

export const OrderSummary = ({ items, total }: OrderSummaryProps) => {
    return (
        <>
            <ul className="order-summary__list">
                {items.map(({ productId, name, price, quantity }) => (
                    <li key={productId} className="order-summary__item">
                        <span>
                            {quantity} × {name}
                        </span>
                        <span>{formatPrice(price * quantity)}</span>
                    </li>
                ))}
            </ul>

            <p className="order-summary__total">Total: {formatPrice(total)}</p>
        </>
    );
};
