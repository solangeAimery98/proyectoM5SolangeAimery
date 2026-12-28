import { act, renderHook, waitFor } from "@testing-library/react";
import type { ReactNode } from "react";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { AuthContext } from "../../src/contexts/auth/AuthContext";
import { CartProvider } from "../../src/contexts/cart/CartProvider";
import { useCart } from "../../src/hooks/useCart";
import { getCart, saveCart } from "../../src/services/cart.service";
import type { User } from "../../src/types/User";
import { ana, juan, mochila, zapatillas } from "../helpers/data";

/* useCart con el CartProvider real. Lo falso es Firestore y la sesión. */

vi.mock("../../src/services/cart.service");

let currentUser: User | null;

const wrapper = ({ children }: { children: ReactNode }) => (
    <AuthContext.Provider
        value={{
            user: currentUser,
            isLoading: false,
            error: "",
            register: vi.fn(),
            login: vi.fn(),
            loginWithGoogle: vi.fn(),
            logout: vi.fn(),
        }}
    >
        <CartProvider>{children}</CartProvider>
    </AuthContext.Provider>
);

// Dibuja el hook y espera a que termine de leer el carrito
const renderLoadedCart = async () => {
    const view = renderHook(() => useCart(), { wrapper });
    await waitFor(() => expect(view.result.current.isLoading).toBe(false));
    return view;
};

beforeEach(() => {
    vi.resetAllMocks(); // cada test arranca con los mocks limpios
    vi.spyOn(console, "error").mockImplementation(() => {}); // los errores de prueba no ensucian la consola

    currentUser = ana;
    vi.mocked(getCart).mockResolvedValue([]);
    vi.mocked(saveCart).mockResolvedValue();
});

describe("useCart", () => {
    it("falla si se usa fuera de CartProvider", () => {
        expect(() => renderHook(() => useCart())).toThrow(
            "useCart debe utilizarse dentro de CartProvider",
        );
    });

    it("lee el carrito guardado y calcula total y cantidad", async () => {
        vi.mocked(getCart).mockResolvedValue([
            { product: mochila, quantity: 2 },
            { product: zapatillas, quantity: 1 },
        ]);

        const { result } = await renderLoadedCart();

        expect(getCart).toHaveBeenCalledWith("ana");
        expect(result.current.total).toBe(170000); // 2 × 50000 + 70000
        expect(result.current.count).toBe(3);
    });

    it("al agregar un producto, lo guarda en Firestore", async () => {
        const { result } = await renderLoadedCart();

        act(() => result.current.addToCart(mochila));

        const expectedCart = [{ product: mochila, quantity: 1 }];
        expect(result.current.items).toEqual(expectedCart);
        expect(saveCart).toHaveBeenLastCalledWith("ana", expectedCart);
    });

    it("no guarda nada hasta terminar de leer, para no pisar el carrito", () => {
        vi.mocked(getCart).mockReturnValue(new Promise(() => {})); // nunca responde

        const { result } = renderHook(() => useCart(), { wrapper });

        expect(result.current.isLoading).toBe(true);
        expect(saveCart).not.toHaveBeenCalled();
    });

    it("sin sesión, el carrito está vacío y no consulta Firestore", async () => {
        currentUser = null;

        const { result } = await renderLoadedCart();

        expect(result.current.items).toEqual([]);
        expect(getCart).not.toHaveBeenCalled();
    });

    it("al cambiar de usuario, no muestra ni guarda el carrito anterior", async () => {
        vi.mocked(getCart).mockResolvedValueOnce([{ product: mochila, quantity: 1 }]);
        const { result, rerender } = await renderLoadedCart();
        expect(result.current.count).toBe(1);

        vi.mocked(getCart).mockResolvedValueOnce([{ product: zapatillas, quantity: 2 }]);
        currentUser = juan;
        rerender();

        expect(result.current.items).toEqual([]); // mientras se lee el de Juan
        await waitFor(() => expect(result.current.count).toBe(2));
        expect(saveCart).not.toHaveBeenCalledWith("juan", [
            { product: mochila, quantity: 1 },
        ]);
    });

    it("si falla la lectura, avisa y permite reintentar", async () => {
        vi.mocked(getCart).mockRejectedValueOnce(new Error("Sin conexión"));
        const { result } = await renderLoadedCart();
        expect(result.current.error).toMatch(/no pudimos cargar tu carrito/i);

        vi.mocked(getCart).mockResolvedValueOnce([{ product: mochila, quantity: 1 }]);
        act(() => result.current.refetch());

        await waitFor(() => expect(result.current.count).toBe(1));
        expect(result.current.error).toBe("");
    });

    it("si falla el guardado, avisa", async () => {
        const { result } = await renderLoadedCart();
        vi.mocked(saveCart).mockRejectedValueOnce(new Error("Sin conexión"));

        act(() => result.current.addToCart(mochila));

        await waitFor(() =>
            expect(result.current.error).toMatch(/no pudimos guardar tu carrito/i),
        );
    });
});
