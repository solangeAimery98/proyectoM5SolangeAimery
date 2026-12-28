import { act, renderHook } from "@testing-library/react";
import { onAuthStateChanged, type User as FirebaseUser } from "firebase/auth";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { auth } from "../../src/config/firebase";
import { AuthProvider } from "../../src/contexts/auth/AuthProvider";
import { useAuth } from "../../src/hooks/useAuth";
import { loginWithEmail } from "../../src/services/auth.service";
import { getUserProfile } from "../../src/services/users.service";
import { ana } from "../helpers/data";

/* useAuth con el AuthProvider real. Lo falso es Firebase. */

vi.mock("firebase/auth");
vi.mock("../../src/services/auth.service");
vi.mock("../../src/services/users.service");

const unsubscribe = vi.fn();
let notifySession: (firebaseUser: FirebaseUser | null) => Promise<void>;

// Hace de Firebase: avisa quién tiene la sesión abierta (null: nadie)
const setSession = async (uid: string | null) => {
    const firebaseUser = uid ? ({ uid } as FirebaseUser) : null;
    Object.assign(auth, { currentUser: firebaseUser });
    await act(() => notifySession(firebaseUser));
};

const renderAuth = () => renderHook(() => useAuth(), { wrapper: AuthProvider });

beforeEach(() => {
    vi.resetAllMocks();
    vi.spyOn(console, "error").mockImplementation(() => {});

    // Guarda la función que registra AuthProvider, para llamarla desde los tests
    vi.mocked(onAuthStateChanged).mockImplementation((_auth, callback) => {
        notifySession = callback as typeof notifySession;
        return unsubscribe;
    });
});

describe("useAuth", () => {
    it("falla si se usa fuera de AuthProvider", () => {
        expect(() => renderHook(() => useAuth())).toThrow(
            "useAuth debe utilizarse dentro de AuthProvider",
        );
    });

    it("está cargando hasta que Firebase responde", async () => {
        const { result } = renderAuth();
        expect(result.current.isLoading).toBe(true);

        await setSession(null);

        expect(result.current.isLoading).toBe(false);
        expect(result.current.user).toBeNull();
    });

    it("recupera la sesión guardada y trae la ficha con su rol", async () => {
        vi.mocked(getUserProfile).mockResolvedValue({ ...ana, role: "admin" });
        const { result } = renderAuth();

        await setSession("ana");

        expect(getUserProfile).toHaveBeenCalledWith("ana");
        expect(result.current.user).toEqual({ ...ana, role: "admin" });
    });

    it("si no se puede leer la ficha, avisa y no deja entrar", async () => {
        vi.mocked(getUserProfile).mockRejectedValue(new Error("Sin conexión"));
        const { result } = renderAuth();

        await setSession("ana");

        expect(result.current.user).toBeNull();
        expect(result.current.error).toMatch(/no pudimos cargar tu cuenta/i);
        expect(result.current.isLoading).toBe(false);
    });

    it("login guarda el usuario", async () => {
        vi.mocked(loginWithEmail).mockResolvedValue(ana);
        const { result } = renderAuth();

        await act(() => result.current.login("ana@mail.com", "secreta"));

        expect(loginWithEmail).toHaveBeenCalledWith("ana@mail.com", "secreta");
        expect(result.current.user).toEqual(ana);
    });

    it("si el login falla, el error llega al formulario y no hay usuario", async () => {
        vi.mocked(loginWithEmail).mockRejectedValue(new Error("Contraseña incorrecta"));
        const { result } = renderAuth();

        await expect(result.current.login("ana@mail.com", "mal")).rejects.toThrow(
            "Contraseña incorrecta",
        );

        expect(result.current.user).toBeNull();
    });

    it("cuando se cierra la sesión, borra el usuario", async () => {
        vi.mocked(getUserProfile).mockResolvedValue(ana);
        const { result } = renderAuth();
        await setSession("ana");

        await setSession(null);

        expect(result.current.user).toBeNull();
    });

    it("deja de escuchar a Firebase al desmontarse", () => {
        const { unmount } = renderAuth();

        unmount();

        expect(unsubscribe).toHaveBeenCalledOnce();
    });
});
