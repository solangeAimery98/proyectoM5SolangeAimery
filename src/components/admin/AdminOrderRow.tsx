import { ORDER_STATUS, ORDER_STATUSES } from "../../config/orderStatus";
import type { Order, OrderStatus } from "../../types/Order";
import { formatDate, formatPrice } from "../../utils/format";
import { OrderStatusBadge } from "../orders/OrderStatusBadge";

import "../../styles/admin/AdminOrderRow.css";

/* Una orden en la lista del panel. Solo dibuja y avisa:
   quien guarda el nuevo estado es AdminOrdersPage. */

interface AdminOrderRowProps {
    order: Order;
    isUpdating: boolean; // true: se está guardando un cambio de estado
    onStatusChange: (id: string, status: OrderStatus) => void;
}

export const AdminOrderRow = ({ order, isUpdating, onStatusChange }: AdminOrderRowProps) => {
    return (
        <li className="admin-order">
            <div className="admin-order__info">
                <p className="admin-order__detail">
                    {formatDate(order.createdAt)} ·{" "}
                    {order.userEmail ?? "Sin email"}
                </p>
                <p className="admin-order__detail">
                    {order.items
                        .map((item) => `${item.quantity} × ${item.name}`)
                        .join(", ")}
                </p>
                <p className="admin-order__total">
                    {formatPrice(order.total)}
                </p>
            </div>

            <OrderStatusBadge status={order.status} />

            <select
                className="admin-order__select"
                value={order.status}
                onChange={(event) =>
                    onStatusChange(
                        order.id,
                        event.target.value as OrderStatus,
                    )
                }
                disabled={isUpdating}
                aria-label={`Cambiar el estado de la orden de ${order.userEmail ?? "un cliente"}`}
            >
                {ORDER_STATUSES.map((status) => (
                    <option key={status} value={status}>
                        {ORDER_STATUS[status]}
                    </option>
                ))}
            </select>
        </li>
    );
};
