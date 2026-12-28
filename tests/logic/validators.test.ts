import { describe, expect, it } from "vitest";

import { validateLogin, validateRegister } from "../../src/utils/validators/auth";
import { validateImage } from "../../src/utils/validators/image";
import { validateProduct } from "../../src/utils/validators/product";

/* Tests unitarios: las validaciones son funciones puras */

const validRegister = {
    name: "Ana",
    email: "ana@mail.com",
    password: "secreta",
    confirmPassword: "secreta",
};

const validProduct = {
    name: "Taza",
    description: "De cerámica",
    price: "5000",
    stock: "0", // sin unidades también es válido
    categoryId: "iluminacion",
};

describe("validateLogin", () => {
    it("acepta datos válidos", () => {
        expect(validateLogin({ email: "ana@mail.com", password: "x" })).toEqual({});
    });

    it.each(["", "ana", "ana@mail", "ana @mail.com"])("rechaza el email '%s'", (email) => {
        expect(validateLogin({ email, password: "x" })).toHaveProperty("email");
    });

    it("exige la contraseña", () => {
        expect(validateLogin({ email: "ana@mail.com", password: "" })).toHaveProperty(
            "password",
        );
    });
});

describe("validateRegister", () => {
    it("acepta datos válidos", () => {
        expect(validateRegister(validRegister)).toEqual({});
    });

    it.each([
        ["name", { name: "   " }],
        ["password", { password: "12345", confirmPassword: "12345" }],
        ["confirmPassword", { confirmPassword: "otra" }],
    ])("avisa solo en %s", (field, change) => {
        const errors = validateRegister({ ...validRegister, ...change });

        expect(Object.keys(errors)).toEqual([field]);
    });
});

describe("validateProduct", () => {
    it("acepta datos válidos, incluso con stock 0", () => {
        expect(validateProduct(validProduct)).toEqual({});
    });

    it.each(["", "0", "-5", "hola"])("rechaza el precio '%s'", (price) => {
        expect(validateProduct({ ...validProduct, price })).toHaveProperty("price");
    });

    it.each(["", "-1", "1.5", "hola"])("rechaza el stock '%s'", (stock) => {
        expect(validateProduct({ ...validProduct, stock })).toHaveProperty("stock");
    });
});

describe("validateImage", () => {
    const createFile = (size: number, type: string) =>
        new File([new Uint8Array(size)], "foto", { type });

    const TWO_MB = 2 * 1024 * 1024;

    it("no exige una foto", () => {
        expect(validateImage(null)).toBeUndefined();
    });

    it("acepta hasta 2 MB exactos", () => {
        expect(validateImage(createFile(TWO_MB, "image/webp"))).toBeUndefined();
    });

    it("rechaza más de 2 MB", () => {
        expect(validateImage(createFile(TWO_MB + 1, "image/png"))).toMatch(/2 MB/);
    });

    it("rechaza otros formatos", () => {
        expect(validateImage(createFile(10, "application/pdf"))).toMatch(/JPG, PNG o WebP/);
    });
});
