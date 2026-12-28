import { screen } from "@testing-library/react";
import { Route, Routes } from "react-router";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { ProtectedRoute } from "../../src/components/auth/ProtectedRoute";
import { getCart, saveCart } from "../../src/services/cart.service";
import { getProducts } from "../../src/services/products.service";
import type { UserRole } from "../../src/types/User";
import { admin, ana } from "../helpers/data";
import { renderWithProviders } from "../helpers/renderWithProviders";

vi.mock("../../src/services/cart.service");
vi.mock("../../src/services/products.service");

beforeEach(() => {
    vi.resetAllMocks();
    vi.mocked(getProducts).mockResolvedValue([]);
    vi.mocked(getCart).mockResolvedValue([]);
    vi.mocked(saveCart).mockResolvedValue();
});

// Un mapa de rutas mínimo: la página privada y los dos destinos posibles
const renderRoutes = (
    options: Parameters<typeof renderWithProviders>[1],
    requiredRole?: UserRole,
) =>
    renderWithProviders(
        <Routes>
            <Route path="/" element={<p>Tienda</p>} />
            <Route path="/login" element={<p>Página de login</p>} />
            <Route element={<ProtectedRoute requiredRole={requiredRole} />}>
                <Route path="/privada" element={<p>Página privada</p>} />
            </Route>
        </Routes>,
        { path: "/privada", ...options },
    );

describe("ProtectedRoute", () => {
    it("sin sesión, manda al login", async () => {
        renderRoutes({ user: null });

        expect(await screen.findByText("Página de login")).toBeInTheDocument();
        expect(screen.queryByText("Página privada")).not.toBeInTheDocument();
    });

    it("con sesión, muestra la página", async () => {
        renderRoutes({ user: ana });

        expect(await screen.findByText("Página privada")).toBeInTheDocument();
    });

    it("mientras verifica la sesión, espera sin redirigir", async () => {
        renderRoutes({ user: null, isAuthLoading: true });

        expect(await screen.findByText("Verificando sesión...")).toBeInTheDocument();
        expect(screen.queryByText("Página de login")).not.toBeInTheDocument();
    });

    it("si pide rol admin, un cliente vuelve a la tienda", async () => {
        renderRoutes({ user: ana }, "admin");

        expect(await screen.findByText("Tienda")).toBeInTheDocument();
        expect(screen.queryByText("Página privada")).not.toBeInTheDocument();
    });

    it("si pide rol admin, un admin entra", async () => {
        renderRoutes({ user: admin }, "admin");

        expect(await screen.findByText("Página privada")).toBeInTheDocument();
    });
});
