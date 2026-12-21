import { useState } from "react";
import { useNavigate } from "react-router";

import { getAuthErrorMessage } from "../utils/authErrors";

type AuthMethod = "email" | "google";

/* Lógica compartida por login y registro:
   ejecuta la acción, controla la carga, muestra el error y redirige si salió bien. */
export function useAuthSubmit() {
    const navigate = useNavigate();

    const [pendingMethod, setPendingMethod] = useState<AuthMethod | null>(null);
    const [errorMessage, setErrorMessage] = useState("");

    const submit = async (method: AuthMethod, action: () => Promise<void>) => {
        setErrorMessage("");
        setPendingMethod(method);

        try {
            await action();
            // replace: el botón "atrás" no vuelve al formulario
            navigate("/", { replace: true });
        } catch (error) {
            console.error("Error de autenticación:", error);
            setErrorMessage(getAuthErrorMessage(error));
        } finally {
            setPendingMethod(null);
        }
    };

    return { submit, pendingMethod, errorMessage };
}
