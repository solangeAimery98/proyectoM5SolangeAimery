import { useEffect, useState } from "react";

import { BarList } from "../../components/BarList";
import { StatCard } from "../../components/StatCard";
import { EmptyState } from "../../components/ui/EmptyState";
import { ErrorMessage } from "../../components/ui/ErrorMessage";
import { PageHeader } from "../../components/ui/PageHeader";
import { Spinner } from "../../components/ui/Spinner";
import { ORDER_STATUS } from "../../config/orderStatus";
import { listenOrdersSince } from "../../services/orders.service";
import type { Order, OrderStatus } from "../../types/Order";
import { getMetrics } from "../../utils/metrics";

import "../../styles/Page.css";
import "../../styles/AdminDashboardPage.css";

/* Portada del panel admin, con las métricas de la tienda: la ruta es /admin (ruta index) */

const METRICS_DAYS = 30; // cuántos días para atrás se miran

// Object.keys devuelve string[]: aclaramos que son estados de una orden
const statuses = Object.keys(ORDER_STATUS) as OrderStatus[];

const formatPrice = (price: number) =>
    `$${price.toLocaleString("es-AR", { maximumFractionDigits: 0 })}`;

export const AdminDashboardPage = () => {
    const [orders, setOrders] = useState<Order[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState("");
    const [attempt, setAttempt] = useState(0); // número de intento

    useEffect(() => {
        const since = new Date();
        since.setDate(since.getDate() - METRICS_DAYS);

        const unsubscribe = listenOrdersSince(
            since,
            (newOrders) => {
                // Corre al principio y cada vez que entra o cambia una orden
                setOrders(newOrders);
                setError("");
                setIsLoading(false);
            },
            (error) => {
                console.error("Error al leer las métricas:", error);
                setError("Revisá tu conexión a internet y volvé a intentar.");
                setIsLoading(false);
            },
        );

        return unsubscribe; // al salir de la página, deja de escuchar
    }, [attempt]);

    const handleRetry = () => {
        setIsLoading(true);
        setError("");
        setAttempt((currentAttempt) => currentAttempt + 1);
    };

    // Dato derivado: se calcula en cada render, no se guarda en un estado
    const metrics = getMetrics(orders);
    const isReady = !isLoading && !error;

    return (
        <section className="page">
            <PageHeader title="Inicio" />

            <p className="page__text">Resumen de los últimos {METRICS_DAYS} días.</p>

            {isLoading && <Spinner label="Cargando métricas..." />}

            {error && (
                <ErrorMessage
                    title="No pudimos cargar las métricas"
                    message={error}
                    onRetry={handleRetry}
                />
            )}

            {isReady && orders.length === 0 && (
                <EmptyState
                    title="Todavía no hay órdenes para resumir"
                    message="Cuando entre una compra, las métricas aparecen acá."
                />
            )}

            {isReady && orders.length > 0 && (
                <>
                    <div className="dashboard__stats">
                        <StatCard label="Ventas" value={formatPrice(metrics.sales)} />
                        <StatCard
                            label="Órdenes (sin canceladas)"
                            value={String(metrics.orderCount)}
                        />
                        <StatCard
                            label="Ticket promedio"
                            value={formatPrice(metrics.averageTicket)}
                        />
                    </div>

                    <div className="dashboard__charts">
                        <section>
                            <h2 className="dashboard__title">Órdenes por estado</h2>
                            <BarList
                                items={statuses.map((status) => ({
                                    id: status,
                                    label: ORDER_STATUS[status],
                                    value: metrics.countByStatus[status],
                                }))}
                            />
                        </section>

                        <section>
                            <h2 className="dashboard__title">
                                Más vendidos (en unidades)
                            </h2>

                            {metrics.topProducts.length > 0 ? (
                                <BarList
                                    items={metrics.topProducts.map((product) => ({
                                        id: product.productId,
                                        label: product.name,
                                        value: product.units,
                                    }))}
                                />
                            ) : (
                                // Hay órdenes, pero todas canceladas
                                <p className="page__text">Todavía no hay ventas.</p>
                            )}
                        </section>
                    </div>
                </>
            )}
        </section>
    );
};
