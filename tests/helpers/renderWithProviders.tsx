import { render } from "@testing-library/react";
import type { ReactNode } from "react";
import { MemoryRouter } from "react-router";
import { vi } from "vitest";

import { AuthContext } from "../../src/contexts/auth/AuthContext";
import { CartProvider } from "../../src/contexts/cart/CartProvider";
import type { AuthContextType } from "../../src/contexts/auth/AuthContext.types";
import { ProductsProvider } from "../../src/contexts/products/ProductsProvider";
import { ThemeProvider } from "../../src/contexts/theme/ThemeProvider";
import type { User } from "../../src/types/User";

/* Dibuja un componente dentro de los mismos providers que main.tsx.
   La sesión es falsa: cada test elige quién entró y en qué página está. */

interface Options {
    user?: User | null; // null: nadie inició sesión
    isAuthLoading?: boolean;
    path?: string;
    auth?: Partial<AuthContextType>; // para comprobar login, register, etc.
}

export const renderWithProviders = (
    ui: ReactNode,
    { user = null, isAuthLoading = false, path = "/", auth = {} }: Options = {},
) =>
    render(
        // MemoryRouter: un router para tests, sin la barra de direcciones
        <MemoryRouter initialEntries={[path]}>
            <ThemeProvider>
                <AuthContext.Provider
                    value={{
                        user,
                        isLoading: isAuthLoading,
                        error: "",
                        register: vi.fn(),
                        login: vi.fn(),
                        loginWithGoogle: vi.fn(),
                        logout: vi.fn(),
                        ...auth,
                    }}
                >
                    <CartProvider>
                        <ProductsProvider>{ui}</ProductsProvider>
                    </CartProvider>
                </AuthContext.Provider>
            </ThemeProvider>
        </MemoryRouter>,
    );
