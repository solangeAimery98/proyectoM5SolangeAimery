import { screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { FirebaseError } from "firebase/app";
import { beforeEach, describe, expect, it, vi } from "vitest";

import App from "../../src/App";
import { getCart, saveCart } from "../../src/services/cart.service";
import { getFeaturedProducts, getProducts } from "../../src/services/products.service";
import { ana } from "../helpers/data";
import { renderWithProviders } from "../helpers/renderWithProviders";

/* Login y registro, con las rutas reales */

vi.mock("../../src/services/cart.service");
vi.mock("../../src/services/products.service");

const login = vi.fn();
const register = vi.fn();
const loginWithGoogle = vi.fn();

const renderPage = (path: string) =>
    renderWithProviders(<App />, { path, auth: { login, register, loginWithGoogle } });

beforeEach(() => {
    vi.resetAllMocks();
    vi.spyOn(console, "error").mockImplementation(() => {});
    vi.mocked(getProducts).mockResolvedValue([]);
    vi.mocked(getFeaturedProducts).mockResolvedValue([]);
    vi.mocked(getCart).mockResolvedValue([]);
    vi.mocked(saveCart).mockResolvedValue();
});

describe("login", () => {
    const fillAndSubmit = async () => {
        const user = userEvent.setup();
        await user.type(screen.getByLabelText("Email"), "ana@mail.com");
        await user.type(screen.getByLabelText("Contraseña"), "secreta");
        await user.click(screen.getByRole("button", { name: "Iniciar sesión" }));
    };

    it("con datos válidos, inicia sesión", async () => {
        renderPage("/login");

        await fillAndSubmit();

        expect(login).toHaveBeenCalledWith("ana@mail.com", "secreta");
    });

    it("vacío, muestra los errores y no llama a Firebase", async () => {
        const user = userEvent.setup();
        renderPage("/login");

        await user.click(screen.getByRole("button", { name: "Iniciar sesión" }));

        expect(screen.getAllByRole("alert")).toHaveLength(2);
        expect(login).not.toHaveBeenCalled();
    });

    it("con la contraseña mal, muestra un mensaje en español", async () => {
        login.mockRejectedValue(new FirebaseError("auth/invalid-credential", ""));
        renderPage("/login");

        await fillAndSubmit();

        expect(await screen.findByRole("alert")).toHaveTextContent(
            "Email o contraseña incorrectos.",
        );
    });

    it("cerrar la ventana de Google no es un error", async () => {
        const user = userEvent.setup();
        loginWithGoogle.mockRejectedValue(new FirebaseError("auth/popup-closed-by-user", ""));
        renderPage("/login");

        await user.click(screen.getByRole("button", { name: "Continuar con Google" }));

        expect(loginWithGoogle).toHaveBeenCalledOnce();
        expect(screen.queryByRole("alert")).not.toBeInTheDocument();
    });

    it("con la sesión iniciada, no se puede entrar al login", async () => {
        renderWithProviders(<App />, { user: ana, path: "/login" });

        expect(
            await screen.findByRole("heading", { name: "Todos los productos" }),
        ).toBeInTheDocument();
    });
});

describe("registro", () => {
    it("con datos válidos, crea la cuenta", async () => {
        const user = userEvent.setup();
        renderPage("/register");

        await user.type(screen.getByLabelText("Nombre"), "Ana");
        await user.type(screen.getByLabelText("Email"), "ana@mail.com");
        await user.type(screen.getByLabelText("Contraseña"), "secreta");
        await user.type(screen.getByLabelText("Repetir contraseña"), "secreta");
        await user.click(screen.getByRole("button", { name: "Crear cuenta" }));

        expect(register).toHaveBeenCalledWith({
            name: "Ana",
            email: "ana@mail.com",
            password: "secreta",
        });
    });

    it("si las contraseñas no coinciden, avisa y no la crea", async () => {
        const user = userEvent.setup();
        renderPage("/register");

        await user.type(screen.getByLabelText("Contraseña"), "secreta");
        await user.type(screen.getByLabelText("Repetir contraseña"), "otra");
        await user.click(screen.getByRole("button", { name: "Crear cuenta" }));

        expect(screen.getByText("Las contraseñas no coinciden.")).toBeInTheDocument();
        expect(register).not.toHaveBeenCalled();
    });
});
