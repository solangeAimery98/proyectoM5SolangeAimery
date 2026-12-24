import { describe, expect, it } from "vitest";

import { cartReducer } from "../src/contexts/cart/cartReducer";
import type { CartItem } from "../src/types/CartItem";
import type { Product } from "../src/types/Product";

/* Tests unitarios del reducer: es una función pura, así que no necesita mocks */

const mochila: Product = {
    id: "mochila",
    name: "Mochila",
    description: "Para la notebook",
    price: 50000,
    stock: 3,
    categoryId: "accesorios",
};

const zapatillas: Product = {
    id: "zapatillas",
    name: "Zapatillas",
    description: "Para correr",
    price: 70000,
    stock: 5,
    categoryId: "ropa",
};

describe("cartReducer", () => {
    describe("load", () => {
        it("reemplaza la lista por el carrito guardado", () => {
            const cart: CartItem[] = [{ product: mochila, quantity: 1 }];
            const savedCart: CartItem[] = [{ product: zapatillas, quantity: 2 }];

            const result = cartReducer(cart, { type: "load", payload: savedCart });

            expect(result).toEqual(savedCart);
        });
    });

    describe("add", () => {
        it("agrega un producto nuevo con cantidad 1", () => {
            const result = cartReducer([], { type: "add", payload: mochila });

            expect(result).toEqual([{ product: mochila, quantity: 1 }]);
        });

        it("suma 1 si el producto ya estaba, sin tocar los demás", () => {
            const cart: CartItem[] = [
                { product: mochila, quantity: 1 },
                { product: zapatillas, quantity: 1 },
            ];

            const result = cartReducer(cart, { type: "add", payload: mochila });

            expect(result).toEqual([
                { product: mochila, quantity: 2 },
                { product: zapatillas, quantity: 1 },
            ]);
        });

        it("no supera el stock", () => {
            const cart: CartItem[] = [{ product: mochila, quantity: 3 }]; // stock: 3

            const result = cartReducer(cart, { type: "add", payload: mochila });

            expect(result).toEqual(cart);
        });

        it("no agrega un producto sin stock", () => {
            const result = cartReducer([], {
                type: "add",
                payload: { ...mochila, stock: 0 },
            });

            expect(result).toEqual([]);
        });
    });

    describe("remove", () => {
        it("quita solo el producto indicado", () => {
            const cart: CartItem[] = [
                { product: mochila, quantity: 1 },
                { product: zapatillas, quantity: 2 },
            ];

            const result = cartReducer(cart, { type: "remove", payload: "mochila" });

            expect(result).toEqual([{ product: zapatillas, quantity: 2 }]);
        });
    });

    describe("updateQuantity", () => {
        it("cambia la cantidad solo de ese producto", () => {
            const cart: CartItem[] = [
                { product: mochila, quantity: 1 },
                { product: zapatillas, quantity: 1 },
            ];

            const result = cartReducer(cart, {
                type: "updateQuantity",
                payload: { id: "mochila", quantity: 3 },
            });

            expect(result).toEqual([
                { product: mochila, quantity: 3 },
                { product: zapatillas, quantity: 1 },
            ]);
        });

        // it.each: el mismo test con distintos valores
        it.each([0, -1, 4])("rechaza la cantidad %i y deja la que estaba", (quantity) => {
            const cart: CartItem[] = [{ product: mochila, quantity: 2 }]; // stock: 3

            const result = cartReducer(cart, {
                type: "updateQuantity",
                payload: { id: "mochila", quantity },
            });

            expect(result).toEqual(cart);
        });
    });

    describe("clear", () => {
        it("vacía el carrito", () => {
            const cart: CartItem[] = [{ product: mochila, quantity: 2 }];

            expect(cartReducer(cart, { type: "clear" })).toEqual([]);
        });
    });

    it("no modifica la lista original", () => {
        const cart: CartItem[] = [{ product: mochila, quantity: 1 }];

        cartReducer(cart, { type: "add", payload: mochila });

        expect(cart).toEqual([{ product: mochila, quantity: 1 }]);
    });
});
