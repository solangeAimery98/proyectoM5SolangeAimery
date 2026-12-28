import "@testing-library/jest-dom/vitest"; // suma comprobaciones como toBeInTheDocument
import { cleanup } from "@testing-library/react";
import { afterEach, vi } from "vitest";

/* Se carga antes de cada archivo de tests */

// Borra lo que dibujó cada test, para que no afecte al siguiente
afterEach(cleanup);

// Ningún test se conecta con el Firebase real
vi.mock("../../src/config/firebase", () => ({ auth: { currentUser: null }, db: {} }));

// jsdom no trae estas funciones del navegador (solo existen en los tests de componentes)
if (typeof HTMLDialogElement !== "undefined") {
    HTMLDialogElement.prototype.showModal = function () {
        this.open = true;
    };
    HTMLDialogElement.prototype.close = function () {
        this.open = false;
    };
    Element.prototype.scrollIntoView = () => {};
    window.scrollTo = () => {};
}
