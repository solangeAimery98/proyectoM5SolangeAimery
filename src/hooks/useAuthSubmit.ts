import { useState } from "react";

import { getAuthErrorMessage } from "../utils/authErrors";

type AuthMethod = "email" | "google";

/* Lógica compartida por login y registro:
   ejecuta la acción, controla la carga y muestra el error.
   Si sale bien, redirige GuestRoute al ver que ya hay un usuario. */
export function useAuthSubmit() {
    const [pendingMethod, setPendingMethod] = useState<AuthMethod | null>(null);
    const [errorMessage, setErrorMessage] = useState("");

    const submit = async (method: AuthMethod, action: () => Promise<void>) => {
        setErrorMessage("");
        setPendingMethod(method);

        try {
            await action();
        } catch (error) {
            console.error("Error de autenticación:", error);
            setErrorMessage(getAuthErrorMessage(error));
        } finally {
            setPendingMethod(null);
        }
    };

    return { submit, pendingMethod, errorMessage };
}
