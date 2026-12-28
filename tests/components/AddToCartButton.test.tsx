import { screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { Route, Routes } from "react-router";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { AddToCartButton } from "../../src/components/cart/AddToCartButton";
import { getCart, saveCart } from "../../src/services/cart.service";
import { getProducts } from "../../src/services/products.service";
import type { Product } from "../../src/types/Product";
import type { User } from "../../src/types/User";
import { ana, mochila } from "../helpers/data";
import { renderWithProviders } from "../helpers/renderWithProviders";

vi.mock("../../src/services/cart.service");
vi.mock("../../src/services/products.service");

beforeEach(() => {
    vi.resetAllMocks();
    vi.mocked(getProducts).mockResolvedValue([]);
    vi.mocked(getCart).mockResolvedValue([]);
    vi.mocked(saveCart).mockResolvedValue();
});

const renderButton = (product: Product, user: User | null) =>
    renderWithProviders(
        <Routes>
            <Route path="/" element={<AddToCartButton product={product} />} />
            <Route path="/login" element={<p>Página de login</p>} />
        </Routes>,
        { user },
    );

describe("AddToCartButton", () => {
    it("agrega el producto al carrito", async () => {
        const user = userEvent.setup();
        renderButton(mochila, ana);
        const button = screen.getByRole("button", { name: "Agregar al carrito: Mochila" });
        await waitFor(() => expect(button).toBeEnabled()); // espera a que se lea el carrito

        await user.click(button);

        expect(saveCart).toHaveBeenLastCalledWith("ana", [
            { product: mochila, quantity: 1 },
        ]);
    });

    it("al llegar al stock, lo dice y se deshabilita", async () => {
        const user = userEvent.setup();
        vi.mocked(getCart).mockResolvedValue([{ product: mochila, quantity: 2 }]); // stock: 3
        renderButton(mochila, ana);
        const button = screen.getByRole("button");
        await waitFor(() => expect(button).toBeEnabled());

        await user.click(button);

        expect(button).toBeDisabled();
        expect(button).toHaveAccessibleName("Ya tenés todo el stock: Mochila");
    });

    it("sin stock, lo dice y no se puede tocar", async () => {
        renderButton({ ...mochila, stock: 0 }, ana);

        const button = await screen.findByRole("button", { name: "Sin stock: Mochila" });

        await waitFor(() => expect(getCart).toHaveBeenCalled());
        expect(button).toBeDisabled();
    });

    it("sin sesión, lleva al login y no agrega nada", async () => {
        const user = userEvent.setup();
        renderButton(mochila, null);

        await user.click(screen.getByRole("button"));

        expect(await screen.findByText("Página de login")).toBeInTheDocument();
        expect(saveCart).not.toHaveBeenCalled();
    });
});
