import type { Product } from "../../src/types/Product";
import type { User } from "../../src/types/User";

/* Datos de ejemplo que comparten los tests */

export const mochila: Product = {
    id: "mochila",
    name: "Mochila",
    description: "Para la notebook",
    price: 50000,
    stock: 3,
    categoryId: "decoracion",
};

export const zapatillas: Product = {
    id: "zapatillas",
    name: "Zapatillas",
    description: "Para correr",
    price: 70000,
    stock: 5,
    categoryId: "mesas",
};

export const ana: User = {
    uid: "ana",
    name: "Ana",
    email: "ana@mail.com",
    role: "customer",
};

export const juan: User = {
    uid: "juan",
    name: "Juan",
    email: "juan@mail.com",
    role: "customer",
};

export const admin: User = {
    uid: "sol",
    name: "Sol",
    email: "sol@mail.com",
    role: "admin",
};
