import { act, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";

import App from "../../src/App";
import { getCart, saveCart } from "../../src/services/cart.service";
import {
    createOrder,
    listenAllOrders,
    listenOrder,
    listenOrdersSince,
    listenUserOrders,
    updateOrderStatus,
} from "../../src/services/orders.service";
import {
    getFeaturedProducts,
    getProductById,
    getProducts,
    getProductsByCategory,
} from "../../src/services/products.service";
import type { Order } from "../../src/types/Order";
import { admin, ana, mochila, zapatillas } from "../helpers/data";
import { renderWithProviders } from "../helpers/renderWithProviders";

/* Tests de integración: la App completa, con sus rutas, providers y páginas reales.
   Lo único falso es lo que habla con Firestore. */

vi.mock("../../src/services/cart.service");
vi.mock("../../src/services/orders.service");
vi.mock("../../src/services/products.service");

const order: Order = {
    id: "orden-1",
    userId: "ana",
    userEmail: "ana@mail.com",
    items: [
        { productId: "mochila", name: "Mochila", price: 50000, quantity: 2 },
        { productId: "zapatillas", name: "Zapatillas", price: 70000, quantity: 1 },
    ],
    total: 170000,
    status: "pending",
    createdAt: new Date(2026, 11, 24),
    updatedAt: new Date(2026, 11, 24),
};

beforeEach(() => {
    vi.resetAllMocks();
    vi.spyOn(console, "error").mockImplementation(() => {});

    vi.mocked(getProducts).mockResolvedValue([mochila, zapatillas]);
    vi.mocked(getFeaturedProducts).mockResolvedValue([]);
    vi.mocked(getCart).mockResolvedValue([]);
    vi.mocked(saveCart).mockResolvedValue();
});

describe("compra completa", () => {
    it("agrega productos, confirma la compra y muestra la orden", async () => {
        const user = userEvent.setup();
        vi.mocked(createOrder).mockResolvedValue("orden-1");
        vi.mocked(listenOrder).mockImplementation((_id, onChange) => {
            onChange(order);
            return () => {};
        });
        renderWithProviders(<App />, { user: ana });

        // 1. En la tienda, agrega dos productos
        await user.click(
            await screen.findByRole("button", { name: "Agregar al carrito: Mochila" }),
        );
        await user.click(
            screen.getByRole("button", { name: "Agregar al carrito: Zapatillas" }),
        );

        // 2. En el carrito, suma otra mochila
        await user.click(
            screen.getByRole("button", { name: "Carrito de compras: 2 productos" }),
        );
        await user.click(screen.getByRole("link", { name: "Ver carrito" }));
        await user.click(
            screen.getByRole("button", { name: "Sumar una unidad de Mochila" }),
        );
        expect(screen.getByText("Total: $170.000")).toBeInTheDocument();

        // 3. Confirma la compra
        await user.click(screen.getByRole("link", { name: "Finalizar compra" }));
        await user.click(screen.getByRole("button", { name: "Confirmar compra" }));

        // 4. Ve su orden, y el carrito queda vacío
        expect(
            await screen.findByRole("heading", { name: "Detalle de la orden" }),
        ).toBeInTheDocument();
        expect(await screen.findByText("Pendiente")).toBeInTheDocument();
        expect(createOrder).toHaveBeenCalledExactlyOnceWith(
            ana,
            [
                { product: mochila, quantity: 2 },
                { product: zapatillas, quantity: 1 },
            ],
            170000,
        );
        expect(saveCart).toHaveBeenLastCalledWith("ana", []);
    });

    it("si falla la orden, avisa, conserva el carrito y permite reintentar", async () => {
        const user = userEvent.setup();
        vi.mocked(getCart).mockResolvedValue([{ product: mochila, quantity: 2 }]);
        vi.mocked(createOrder).mockRejectedValueOnce(new Error("Sin conexión"));
        vi.mocked(listenOrder).mockReturnValue(() => {});
        renderWithProviders(<App />, { user: ana, path: "/checkout" });

        await user.click(await screen.findByRole("button", { name: "Confirmar compra" }));

        expect(await screen.findByRole("alert")).toHaveTextContent(
            "No pudimos confirmar tu compra",
        );
        expect(screen.getByText("2 × Mochila")).toBeInTheDocument();
        expect(saveCart).not.toHaveBeenCalledWith("ana", []);

        vi.mocked(createOrder).mockResolvedValueOnce("orden-1");
        await user.click(screen.getByRole("button", { name: "Confirmar compra" }));

        expect(
            await screen.findByRole("heading", { name: "Detalle de la orden" }),
        ).toBeInTheDocument();
    });
});

describe("catálogo", () => {
    it("busca por nombre y avisa si no hay resultados", async () => {
        const user = userEvent.setup();
        renderWithProviders(<App />);
        await screen.findByRole("heading", { name: "Mochila" });
        await user.click(screen.getByRole("button", { name: "Buscar productos" }));
        const search = screen.getByLabelText("Buscar por nombre");

        await user.type(search, "zapa");

        await waitFor(() =>
            expect(screen.queryByRole("heading", { name: "Mochila" })).not.toBeInTheDocument(),
        );
        expect(screen.getByRole("heading", { name: "Zapatillas" })).toBeInTheDocument();

        await user.clear(search);
        await user.type(search, "heladera");

        expect(await screen.findByText("No encontramos productos")).toBeInTheDocument();
    });
});

describe("catálogo: categoría y detalle", () => {
    it("filtra por categoría", async () => {
        const user = userEvent.setup();
        vi.mocked(getProductsByCategory).mockResolvedValue([zapatillas]);
        renderWithProviders(<App />);
        await screen.findByRole("heading", { name: "Mochila" });

        await user.click(within(screen.getByRole("banner")).getByRole("link", { name: "Mesas" }));

        expect(await screen.findByRole("heading", { name: "Zapatillas" })).toBeInTheDocument();
        expect(screen.queryByRole("heading", { name: "Mochila" })).not.toBeInTheDocument();
        expect(getProductsByCategory).toHaveBeenCalledWith("mesas");
    });

    it("muestra el detalle de un producto", async () => {
        vi.mocked(getProductById).mockResolvedValue(mochila);
        renderWithProviders(<App />, { path: "/products/mochila" });

        expect(await screen.findByRole("heading", { name: "Mochila" })).toBeInTheDocument();
        expect(screen.getByText("Stock disponible: 3")).toBeInTheDocument();
    });

    it("avisa si el producto no existe", async () => {
        vi.mocked(getProductById).mockResolvedValue(null);
        renderWithProviders(<App />, { path: "/products/no-existe" });

        expect(await screen.findByText("No encontramos este producto")).toBeInTheDocument();
    });
});

describe("mis órdenes", () => {
    it("muestra las compras del usuario", async () => {
        vi.mocked(listenUserOrders).mockImplementation((_uid, onChange) => {
            onChange([order]);
            return () => {};
        });
        renderWithProviders(<App />, { user: ana, path: "/orders" });

        expect(await screen.findByText("$170.000")).toBeInTheDocument();
        expect(listenUserOrders).toHaveBeenCalledWith(
            "ana",
            expect.any(Function),
            expect.any(Function),
        );
    });

    it("si falla, avisa y permite reintentar", async () => {
        const user = userEvent.setup();
        vi.mocked(listenUserOrders).mockImplementationOnce((_uid, _onChange, onError) => {
            onError(new Error("Sin conexión"));
            return () => {};
        });
        renderWithProviders(<App />, { user: ana, path: "/orders" });
        await screen.findByText("No pudimos cargar tus órdenes");

        vi.mocked(listenUserOrders).mockImplementation((_uid, onChange) => {
            onChange([]);
            return () => {};
        });
        await user.click(screen.getByRole("button", { name: "Reintentar" }));

        expect(
            await screen.findByText("Todavía no hiciste ninguna compra"),
        ).toBeInTheDocument();
    });
});

describe("panel admin", () => {
    it("el inicio muestra las métricas y se actualiza cuando entra una orden", async () => {
        let sendOrders: (orders: Order[]) => void = () => {};
        vi.mocked(listenOrdersSince).mockImplementation((_since, onChange) => {
            sendOrders = onChange; // la guardamos para simular una compra después
            onChange([order]);
            return () => {};
        });
        renderWithProviders(<App />, { user: admin, path: "/admin" });
        const card = (label: string) => screen.getByText(label).parentElement;

        expect(card("Ventas")).toHaveTextContent("$170.000");
        expect(screen.getByText("Mochila").closest("li")).toHaveTextContent("2");

        act(() => sendOrders([order, { ...order, id: "orden-2", total: 30000 }]));

        expect(card("Ventas")).toHaveTextContent("$200.000");
        expect(card("Ticket promedio")).toHaveTextContent("$100.000");
        expect(screen.getByText("Mochila").closest("li")).toHaveTextContent("4");
    });

    it("si fallan las métricas, avisa y permite reintentar", async () => {
        const user = userEvent.setup();
        vi.mocked(listenOrdersSince).mockImplementationOnce((_since, _onChange, onError) => {
            onError(new Error("Sin conexión"));
            return () => {};
        });
        renderWithProviders(<App />, { user: admin, path: "/admin" });
        expect(screen.getByText("No pudimos cargar las métricas")).toBeInTheDocument();

        vi.mocked(listenOrdersSince).mockImplementation((_since, onChange) => {
            onChange([]);
            return () => {};
        });
        await user.click(screen.getByRole("button", { name: "Reintentar" }));

        expect(screen.getByText("Todavía no hay órdenes para resumir")).toBeInTheDocument();
    });

    it("cambia el estado de una orden", async () => {
        const user = userEvent.setup();
        vi.mocked(updateOrderStatus).mockResolvedValue();
        vi.mocked(listenAllOrders).mockImplementation((_status, onChange) => {
            onChange([order]);
            return () => {};
        });
        renderWithProviders(<App />, { user: admin, path: "/admin/orders" });

        const row = (await screen.findByText("$170.000")).closest("li")!;
        await user.selectOptions(within(row).getByRole("combobox"), "completed");

        expect(updateOrderStatus).toHaveBeenCalledWith("orden-1", "completed");
    });
});
