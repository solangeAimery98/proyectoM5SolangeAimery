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
import { ana, mochila, zapatillas } from "../helpers/data";
import { renderWithProviders } from "../helpers/renderWithProviders";

vi.mock("../../src/services/cart.service");
vi.mock("../../src/services/products.service");

beforeEach(() => {
    vi.resetAllMocks();
    vi.spyOn(console, "error").mockImplementation(() => {});
    vi.mocked(getProducts).mockResolvedValue([mochila, zapatillas]);
    vi.mocked(getProductsByCategory).mockResolvedValue([zapatillas]);
    vi.mocked(getFeaturedProducts).mockResolvedValue([zapatillas]);
    vi.mocked(getCart).mockResolvedValue([]);
    vi.mocked(saveCart).mockResolvedValue();
});

describe("favoritos", () => {
    const title = { name: "Nuestros favoritos" };

    it("muestra solo los destacados", async () => {
        renderWithProviders(<App />);

        const section = screen.getByRole("heading", title).closest("section")!;

        expect(
            await within(section).findByRole("heading", { name: "Zapatillas" }),
        ).toBeInTheDocument();
        expect(within(section).queryByText("Mochila")).not.toBeInTheDocument();
    });

    it("sin destacados, la sección no aparece", async () => {
        vi.mocked(getFeaturedProducts).mockResolvedValue([]);
        renderWithProviders(<App />);

        await screen.findByRole("heading", { name: "Mochila" });

        expect(screen.queryByRole("heading", title)).not.toBeInTheDocument();
    });

    it("si fallan, la portada sigue funcionando", async () => {
        vi.mocked(getFeaturedProducts).mockRejectedValue(new Error("Sin conexión"));
        renderWithProviders(<App />);

        expect(await screen.findByRole("heading", { name: "Mochila" })).toBeInTheDocument();
        expect(screen.queryByRole("heading", title)).not.toBeInTheDocument();
    });
});

describe("carrusel y footer", () => {
    it("el carrusel lleva a la categoría elegida", async () => {
        const user = userEvent.setup();
        renderWithProviders(<App />);

        await user.click(screen.getByRole("link", { name: "Ver mesas" }));

        expect(getProductsByCategory).toHaveBeenCalledWith("mesas");
    });

    it("el logo y la firma cambian con el modo claro y oscuro", async () => {
        const user = userEvent.setup();
        renderWithProviders(<App />);
        const signature = screen.getByAltText("Solange Aimery");
        const [logo] = screen.getAllByAltText("Morada"); // el de la Navbar
        expect(signature).toHaveAttribute("src", "/firma/firma-bordo.webp");
        expect(logo).toHaveAttribute("src", "/logo/logo-bordo.webp");

        await user.click(screen.getByRole("button", { name: "Activar modo oscuro" }));

        expect(signature).toHaveAttribute("src", "/firma/firma-rosa.webp");
        expect(logo).toHaveAttribute("src", "/logo/logo-rosa.webp");
    });

    it("el footer muestra Mis órdenes solo con la sesión iniciada", () => {
        const { unmount } = renderWithProviders(<App />);
        const footer = () => within(screen.getByRole("contentinfo"));
        expect(footer().queryByText("Mis órdenes")).not.toBeInTheDocument();
        unmount();

        renderWithProviders(<App />, { user: ana });
        expect(footer().getByRole("link", { name: "Mis órdenes" })).toBeInTheDocument();
    });
});
