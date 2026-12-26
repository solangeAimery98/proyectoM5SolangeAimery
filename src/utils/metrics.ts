import type { Order, OrderStatus } from "../types/Order";

/* Métricas del panel admin. Es una función pura: recibe órdenes y devuelve números,
   sin pedir datos ni guardar nada. */

export interface ProductSales {
    productId: string;
    name: string;
    units: number;
}

export interface Metrics {
    sales: number; // suma de los totales, sin las canceladas
    orderCount: number; // cantidad de órdenes, sin las canceladas
    averageTicket: number; // cuánto se gasta por orden, en promedio
    countByStatus: Record<OrderStatus, number>; // acá sí están las canceladas
    topProducts: ProductSales[]; // del más vendido al menos vendido
}

const TOP_PRODUCTS_LIMIT = 5;

// Junta las unidades de un mismo producto, aunque estén en órdenes distintas
const getTopProducts = (orders: Order[]): ProductSales[] => {
    const salesById = new Map<string, ProductSales>(); // id del producto → sus ventas

    for (const order of orders) {
        for (const { productId, name, quantity } of order.items) {
            const units = salesById.get(productId)?.units ?? 0; // 0: es la primera vez que aparece

            salesById.set(productId, { productId, name, units: units + quantity });
        }
    }

    return [...salesById.values()]
        .sort((a, b) => b.units - a.units)
        .slice(0, TOP_PRODUCTS_LIMIT);
};

export const getMetrics = (orders: Order[]): Metrics => {
    const countByStatus: Metrics["countByStatus"] = {
        pending: 0,
        processing: 0,
        completed: 0,
        cancelled: 0,
    };

    for (const order of orders) countByStatus[order.status] += 1;

    // Una orden cancelada no es una venta
    const validOrders = orders.filter((order) => order.status !== "cancelled");
    const sales = validOrders.reduce((sum, order) => sum + order.total, 0);

    return {
        sales,
        orderCount: validOrders.length,
        // Sin órdenes sería 0 / 0, que en JavaScript da NaN
        averageTicket: validOrders.length > 0 ? sales / validOrders.length : 0,
        countByStatus,
        topProducts: getTopProducts(validOrders),
    };
};
