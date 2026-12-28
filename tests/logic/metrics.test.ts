import { describe, expect, it } from "vitest";

import type { Order } from "../../src/types/Order";
import { getMetrics } from "../../src/utils/metrics";

const lamp = { productId: "lampara", name: "Lámpara", price: 100 };
const table = { productId: "mesa", name: "Mesa", price: 300 };

// Una orden de ejemplo: cada test cambia solo lo que le importa
const createOrder = (data: Partial<Order>): Order => ({
    id: "orden",
    userId: "ana",
    items: [],
    total: 0,
    status: "pending",
    createdAt: new Date(),
    updatedAt: new Date(),
    ...data,
});

describe("getMetrics", () => {
    it("suma las ventas y calcula el ticket promedio", () => {
        const metrics = getMetrics([
            createOrder({ total: 100 }),
            createOrder({ total: 300, status: "completed" }),
        ]);

        expect(metrics.sales).toBe(400);
        expect(metrics.orderCount).toBe(2);
        expect(metrics.averageTicket).toBe(200);
    });

    it("las canceladas no son ventas, pero se cuentan en su estado", () => {
        const metrics = getMetrics([
            createOrder({ total: 100, items: [{ ...lamp, quantity: 1 }] }),
            createOrder({
                total: 300,
                items: [{ ...table, quantity: 1 }],
                status: "cancelled",
            }),
        ]);

        expect(metrics.sales).toBe(100);
        expect(metrics.averageTicket).toBe(100);
        expect(metrics.topProducts.map(({ name }) => name)).toEqual(["Lámpara"]);
        expect(metrics.countByStatus).toEqual({
            pending: 1,
            processing: 0,
            completed: 0,
            cancelled: 1,
        });
    });

    it("junta las unidades de un producto y ordena del más al menos vendido", () => {
        const metrics = getMetrics([
            createOrder({
                items: [
                    { ...lamp, quantity: 1 },
                    { ...table, quantity: 2 },
                ],
            }),
            createOrder({ items: [{ ...lamp, quantity: 3 }] }),
        ]);

        expect(metrics.topProducts).toEqual([
            { productId: "lampara", name: "Lámpara", units: 4 },
            { productId: "mesa", name: "Mesa", units: 2 },
        ]);
    });

    it("muestra como máximo cinco productos", () => {
        const items = ["a", "b", "c", "d", "e", "f"].map((id) => ({
            ...lamp,
            productId: id,
            quantity: 1,
        }));

        expect(getMetrics([createOrder({ items })]).topProducts).toHaveLength(5);
    });

    it("sin órdenes, todo da cero", () => {
        const metrics = getMetrics([]);

        expect(metrics.sales).toBe(0);
        expect(metrics.averageTicket).toBe(0); // no NaN
        expect(metrics.topProducts).toEqual([]);
    });
});
