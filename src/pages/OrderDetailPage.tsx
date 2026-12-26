import { useEffect, useState } from "react";
import { useParams } from "react-router";

import { OrderStatusBadge } from "../components/OrderStatusBadge";
import { ButtonLink } from "../components/ui/ButtonLink";
import { EmptyState } from "../components/ui/EmptyState";
import { ErrorMessage } from "../components/ui/ErrorMessage";
import { PageHeader } from "../components/ui/PageHeader";
import { Spinner } from "../components/ui/Spinner";
import { listenOrder } from "../services/orders.service";
import type { Order } from "../types/Order";
import { formatDate, formatPrice } from "../utils/format";

import "../styles/Page.css";
import "../styles/OrderDetailPage.css";

/* Detalle de una orden: la ruta es /orders/:id */

export const OrderDetailPage = () => {
    const { id } = useParams(); // el id viene de la URL

    const [order, setOrder] = useState<Order | null>(null);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState("");
    const [attempt, setAttempt] = useState(0); // número de intento

    useEffect(() => {
        if (!id) return; // TypeScript: id podría ser undefined

        const unsubscribe = listenOrder(
            id,
            (newOrder) => {
                // Corre al principio y cada vez que cambia la orden
                setOrder(newOrder);
                setError("");
                setIsLoading(false);
            },
            (error) => {
                console.error("Error al leer la orden:", error);
                setError("Revisá tu conexión a internet y volvé a intentar.");
                setIsLoading(false);
            },
        );

        return unsubscribe; // al salir de la página, deja de escuchar
    }, [id, attempt]);

    const handleRetry = () => {
        setIsLoading(true);
        setError("");
        setAttempt((currentAttempt) => currentAttempt + 1);
    };

    const isReady = !isLoading && !error;

    return (
        <section className="page">
            <PageHeader title="Detalle de la orden" />

            {isLoading && <Spinner label="Cargando la orden..." />}

            {error && (
                <ErrorMessage
                    title="No pudimos cargar la orden"
                    message={error}
                    onRetry={handleRetry}
                />
            )}

            {isReady && !order && (
                <EmptyState
                    title="No encontramos esta orden"
                    action={<ButtonLink to="/orders">Ver mis órdenes</ButtonLink>}
                />
            )}

            {isReady && order && (
                <div className="order-detail">
                    <p className="order-detail__info">
                        {formatDate(order.createdAt)}
                        <OrderStatusBadge status={order.status} />
                    </p>

                    <ul className="order-detail__list">
                        {order.items.map((item) => (
                            <li key={item.productId} className="order-detail__item">
                                <span>
                                    {item.quantity} × {item.name}
                                </span>
                                <span>
                                    {formatPrice(item.price * item.quantity)}
                                </span>
                            </li>
                        ))}
                    </ul>

                    <p className="order-detail__total">
                        Total: {formatPrice(order.total)}
                    </p>

                    <ButtonLink to="/orders" variant="secondary" fullWidth>
                        Ver mis órdenes
                    </ButtonLink>
                </div>
            )}
        </section>
    );
};
