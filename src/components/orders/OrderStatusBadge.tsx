import { ORDER_STATUS } from "../../config/orderStatus";
import type { OrderStatus } from "../../types/Order";

import "../../styles/orders/OrderStatusBadge.css";

/* Etiqueta con el estado de una orden */

interface OrderStatusBadgeProps {
    status: OrderStatus;
}

export const OrderStatusBadge = ({ status }: OrderStatusBadgeProps) => {
    return (
        <span className={`order-status order-status--${status}`}>
            {ORDER_STATUS[status]}
        </span>
    );
};
