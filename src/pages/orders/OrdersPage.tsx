import { useEffect, useState } from "react";

import { OrderStatusBadge } from "../../components/orders/OrderStatusBadge";
import { ButtonLink } from "../../components/ui/ButtonLink";
import { EmptyState } from "../../components/ui/EmptyState";
import { ErrorMessage } from "../../components/ui/ErrorMessage";
import { PageHeader } from "../../components/ui/PageHeader";
import { Spinner } from "../../components/ui/Spinner";
import { useAuth } from "../../hooks/useAuth";
import { listenUserOrders } from "../../services/orders.service";
import type { Order } from "../../types/Order";
import { formatDate, formatPrice } from "../../utils/format";

import "../../styles/base/Page.css";
import "../../styles/orders/OrdersPage.css";

/* Historial de órdenes del usuario: la ruta es /orders */

export const OrdersPage = () => {
    const { user } = useAuth();
    const uid = user?.uid;

    const [orders, setOrders] = useState<Order[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState("");
    const [attempt, setAttempt] = useState(0); // número de intento

    useEffect(() => {
        if (!uid) return;

        const unsubscribe = listenUserOrders(
            uid,
            (newOrders) => {
                // Corre al principio y cada vez que cambia una orden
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

        return unsubscribe; // al salir de la página, deja de escuchar
    }, [uid, attempt]);

    const handleRetry = () => {
        setIsLoading(true);
        setError("");
        setAttempt((currentAttempt) => currentAttempt + 1);
    };

    const isReady = !isLoading && !error;

    return (
        <section className="page">
            <PageHeader title="Mis órdenes" />

            {isLoading && <Spinner label="Cargando tus órdenes..." />}

            {error && (
                <ErrorMessage
                    title="No pudimos cargar tus órdenes"
                    message={error}
                    onRetry={handleRetry}
                />
            )}

            {isReady && orders.length === 0 && (
                <EmptyState
                    title="Todavía no hiciste ninguna compra"
                    message="Cuando compres algo, lo vas a ver acá."
                    action={<ButtonLink to="/">Ver productos</ButtonLink>}
                />
            )}

            {isReady && orders.length > 0 && (
                <ul className="orders__list">
                    {orders.map((order) => {
                        const units = order.items.reduce(
                            (sum, item) => sum + item.quantity,
                            0,
                        );

                        return (
                            <li key={order.id} className="orders__item">
                                <div className="orders__info">
                                    <p className="orders__date">
                                        {formatDate(order.createdAt)} ·{" "}
                                        {units} {units === 1 ? "producto" : "productos"}
                                    </p>
                                    <p className="orders__total">
                                        {formatPrice(order.total)}
                                    </p>
                                </div>

                                <OrderStatusBadge status={order.status} />

                                <ButtonLink
                                    to={`/orders/${order.id}`}
                                    variant="secondary"
                                    size="sm"
                                >
                                    Ver detalle
                                </ButtonLink>
                            </li>
                        );
                    })}
                </ul>
            )}
        </section>
    );
};
