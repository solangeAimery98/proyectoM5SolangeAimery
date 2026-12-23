import { useEffect, useState } from "react";

import { OrderStatusBadge } from "../../components/OrderStatusBadge";
import { Button } from "../../components/ui/Button";
import { EmptyState } from "../../components/ui/EmptyState";
import { ErrorMessage } from "../../components/ui/ErrorMessage";
import { PageHeader } from "../../components/ui/PageHeader";
import { Spinner } from "../../components/ui/Spinner";
import { ORDER_STATUS } from "../../config/orderStatus";
import { listenAllOrders, updateOrderStatus } from "../../services/orders.service";
import type { Order, OrderStatus } from "../../types/Order";

import "../../styles/Page.css";
import "../../styles/AdminOrdersPage.css";

/* Gestión de órdenes: la ruta es /admin/orders */

// Object.keys devuelve string[]: aclaramos que son estados de una orden
const statuses = Object.keys(ORDER_STATUS) as OrderStatus[];

export const AdminOrdersPage = () => {
    const [orders, setOrders] = useState<Order[]>([]);
    const [filter, setFilter] = useState<OrderStatus | null>(null); // null: todas
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState("");
    const [attempt, setAttempt] = useState(0); // número de intento

    const [updatingId, setUpdatingId] = useState(""); // orden que se está guardando
    const [updateError, setUpdateError] = useState("");

    useEffect(() => {
        const unsubscribe = listenAllOrders(
            filter,
            (newOrders) => {
                // Corre al principio y cada vez que entra o cambia una orden
                setOrders(newOrders);
                setError("");
                setIsLoading(false);
            },
            (error) => {
                console.error("Error al leer las órdenes:", error);
                setError("Revisá tu conexión a internet y volvé a intentar.");
                setIsLoading(false);
            },
        );

        return unsubscribe; // al cambiar el filtro o salir, deja de escuchar
    }, [filter, attempt]);

    const handleRetry = () => {
        setIsLoading(true);
        setError("");
        setAttempt((currentAttempt) => currentAttempt + 1);
    };

    const handleFilterChange = (newFilter: OrderStatus | null) => {
        // Si es el mismo, el efecto no se repite y quedaría cargando para siempre
        if (newFilter === filter) return;

        setIsLoading(true);
        setError("");
        setUpdateError("");
        setFilter(newFilter);
    };

    // No hace falta tocar la lista: onSnapshot avisa del cambio
    const handleStatusChange = async (id: string, status: OrderStatus) => {
        setUpdatingId(id);
        setUpdateError("");

        try {
            await updateOrderStatus(id, status);
        } catch (error) {
            console.error("Error al cambiar el estado:", error);
            setUpdateError("No pudimos cambiar el estado. Volvé a intentar.");
        } finally {
            setUpdatingId("");
        }
    };

    const isReady = !isLoading && !error;

    return (
        <section className="page">
            <PageHeader title="Órdenes" />

            <div className="admin-orders__filters">
                <Button
                    size="sm"
                    variant={filter === null ? "primary" : "secondary"}
                    aria-pressed={filter === null}
                    onClick={() => handleFilterChange(null)}
                >
                    Todas
                </Button>

                {statuses.map((status) => (
                    <Button
                        key={status}
                        size="sm"
                        variant={filter === status ? "primary" : "secondary"}
                        aria-pressed={filter === status}
                        onClick={() => handleFilterChange(status)}
                    >
                        {ORDER_STATUS[status]}
                    </Button>
                ))}
            </div>

            {updateError && (
                <p className="admin-orders__error" role="alert">
                    {updateError}
                </p>
            )}

            {isLoading && <Spinner label="Cargando órdenes..." />}

            {error && (
                <ErrorMessage
                    title="No pudimos cargar las órdenes"
                    message={error}
                    onRetry={handleRetry}
                />
            )}

            {isReady && orders.length === 0 && (
                <EmptyState
                    title="No hay órdenes para mostrar"
                    message={filter ? "Probá con otro estado." : undefined}
                />
            )}

            {isReady && orders.length > 0 && (
                <ul className="admin-orders__list">
                    {orders.map((order) => (
                        <li key={order.id} className="admin-orders__item">
                            <div className="admin-orders__info">
                                <p className="admin-orders__detail">
                                    {order.createdAt.toLocaleDateString("es-AR")} ·{" "}
                                    {order.userEmail ?? "Sin email"}
                                </p>
                                <p className="admin-orders__detail">
                                    {order.items
                                        .map((item) => `${item.quantity} × ${item.name}`)
                                        .join(", ")}
                                </p>
                                <p className="admin-orders__total">
                                    ${order.total.toLocaleString("es-AR")}
                                </p>
                            </div>

                            <OrderStatusBadge status={order.status} />

                            <select
                                className="admin-orders__select"
                                value={order.status}
                                onChange={(event) =>
                                    handleStatusChange(
                                        order.id,
                                        event.target.value as OrderStatus,
                                    )
                                }
                                disabled={updatingId === order.id}
                                aria-label={`Cambiar el estado de la orden de ${order.userEmail ?? "un cliente"}`}
                            >
                                {statuses.map((status) => (
                                    <option key={status} value={status}>
                                        {ORDER_STATUS[status]}
                                    </option>
                                ))}
                            </select>
                        </li>
                    ))}
                </ul>
            )}
        </section>
    );
};
