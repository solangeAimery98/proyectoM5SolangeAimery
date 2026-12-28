import { screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";

import App from "../../src/App";
import { getCart, saveCart } from "../../src/services/cart.service";
import {
    getFeaturedProducts,
    getProducts,
    getProductsByCategory,
} from "../../src/services/products.service";
import { admin, ana, mochila, zapatillas } from "../helpers/data";
import { renderWithProviders } from "../helpers/renderWithProviders";

vi.mock("../../src/services/cart.service");
vi.mock("../../src/services/orders.service");
vi.mock("../../src/services/products.service");

beforeEach(() => {
    vi.resetAllMocks();
    vi.mocked(getProducts).mockResolvedValue([mochila, zapatillas]);
    vi.mocked(getFeaturedProducts).mockResolvedValue([]);
    vi.mocked(getProductsByCategory).mockResolvedValue([zapatillas]);
    vi.mocked(getCart).mockResolvedValue([{ product: mochila, quantity: 2 }]);
    vi.mocked(saveCart).mockResolvedValue();
});

// Algunos links se repiten en el Footer: miramos solo la Navbar (banner)
const navbar = () => within(screen.getByRole("banner"));

const openAccount = (user: ReturnType<typeof userEvent.setup>) =>
    user.click(screen.getByRole("button", { name: "Tu cuenta" }));

describe("menú de la cuenta", () => {
    it("sin sesión, ofrece entrar o registrarse", async () => {
        const user = userEvent.setup();
        renderWithProviders(<App />);

        await openAccount(user);

        expect(screen.getByRole("link", { name: "Registrate" })).toBeInTheDocument();
        expect(screen.queryByText("Mis órdenes")).not.toBeInTheDocument();

        await user.click(screen.getByRole("link", { name: "Entrá" }));

        expect(screen.getByRole("heading", { name: "Iniciar sesión" })).toBeInTheDocument();
        expect(screen.queryByRole("link", { name: "Entrá" })).not.toBeInTheDocument();
    });

    it("un cliente ve sus órdenes, pero no el panel admin", async () => {
        const user = userEvent.setup();
        renderWithProviders(<App />, { user: ana });

        await openAccount(user);

        expect(navbar().getByRole("link", { name: "Mis órdenes" })).toBeInTheDocument();
        expect(screen.queryByText("Panel admin")).not.toBeInTheDocument();
    });

    it("un admin ve el panel, y puede cerrar sesión", async () => {
        const user = userEvent.setup();
        const logout = vi.fn().mockResolvedValue(undefined);
        renderWithProviders(<App />, { user: admin, auth: { logout } });

        await openAccount(user);
        expect(screen.getByRole("link", { name: "Panel admin" })).toBeInTheDocument();
        await user.click(screen.getByRole("button", { name: "Cerrar sesión" }));

        expect(logout).toHaveBeenCalledOnce();
    });

    it("se cierra con Escape, con un clic afuera o al abrir otro panel", async () => {
        const user = userEvent.setup();
        renderWithProviders(<App />);
        const isOpen = () => screen.queryByRole("link", { name: "Entrá" }) !== null;

        await openAccount(user);
        expect(isOpen()).toBe(true);
        await user.keyboard("{Escape}");
        expect(isOpen()).toBe(false);

        await openAccount(user);
        await user.click(screen.getByRole("heading", { name: "Todos los productos" }));
        expect(isOpen()).toBe(false);

        await openAccount(user);
        await user.click(screen.getByRole("button", { name: "Buscar productos" }));
        expect(isOpen()).toBe(false);
        expect(screen.getByLabelText("Buscar por nombre")).toHaveFocus();
    });
});

describe("carrito lateral", () => {
    it("muestra los productos y el total, y se puede cerrar", async () => {
        const user = userEvent.setup();
        renderWithProviders(<App />, { user: ana });

        await user.click(
            await screen.findByRole("button", { name: "Carrito de compras: 2 productos" }),
        );

        const cart = within(screen.getByRole("dialog", { name: "Resumen del carrito" }));
        expect(cart.getByText("2 × $50.000")).toBeInTheDocument();
        expect(cart.getByText("Total: $100.000")).toBeInTheDocument();

        await user.click(cart.getByRole("button", { name: "Cerrar resumen del carrito" }));
        expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    });
});

describe("búsqueda y categorías", () => {
    it("buscar desde otra página lleva a los resultados", async () => {
        const user = userEvent.setup();
        renderWithProviders(<App />, { path: "/login" });

        await user.click(screen.getByRole("button", { name: "Buscar productos" }));
        await user.type(screen.getByLabelText("Buscar por nombre"), "zapa{Enter}");

        expect(
            await screen.findByRole("heading", { name: 'Resultados para "zapa"' }),
        ).toBeInTheDocument();
        expect(screen.getByRole("heading", { name: "Zapatillas" })).toBeInTheDocument();
        expect(screen.queryByRole("heading", { name: "Mochila" })).not.toBeInTheDocument();
    });

    it("elegir una categoría borra la búsqueda, y se puede volver a ver todo", async () => {
        const user = userEvent.setup();
        renderWithProviders(<App />);
        await user.click(screen.getByRole("button", { name: "Buscar productos" }));
        await user.type(screen.getByLabelText("Buscar por nombre"), "mochi");
        await screen.findByRole("heading", { name: 'Resultados para "mochi"' });

        await user.click(navbar().getByRole("link", { name: "Mesas" }));

        expect(await screen.findByRole("heading", { name: "Mesas" })).toBeInTheDocument();
        expect(await screen.findByRole("heading", { name: "Zapatillas" })).toBeInTheDocument();
        expect(navbar().getByRole("link", { name: "Mesas" })).toHaveAttribute("aria-current");

        await user.click(screen.getByRole("button", { name: "Ver todos los productos" }));

        expect(await screen.findByRole("heading", { name: "Mochila" })).toBeInTheDocument();
        expect(screen.getByRole("heading", { name: "Todos los productos" })).toBeInTheDocument();
    });
});
