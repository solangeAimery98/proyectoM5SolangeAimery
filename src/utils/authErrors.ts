import { FirebaseError } from "firebase/app";

/* Firebase devuelve códigos en inglés: acá se traducen a mensajes para el usuario. */

const DEFAULT_MESSAGE = "Algo salió mal. Intentá de nuevo en unos minutos.";

const AUTH_ERROR_MESSAGES: Record<string, string> = {
    // Un solo mensaje para email y contraseña: no revela si ese email tiene cuenta
    "auth/invalid-credential": "Email o contraseña incorrectos.",
    "auth/user-not-found": "Email o contraseña incorrectos.",
    "auth/wrong-password": "Email o contraseña incorrectos.",
    "auth/email-already-in-use":
        "Ya existe una cuenta con ese email. Probá iniciar sesión.",
    "auth/invalid-email": "El email no es válido.",
    "auth/weak-password": "Elegí una contraseña más segura.",
    "auth/too-many-requests":
        "Demasiados intentos. Esperá unos minutos y volvé a probar.",
    "auth/network-request-failed":
        "No hay conexión. Revisá tu internet e intentá de nuevo.",
    "auth/popup-blocked":
        "El navegador bloqueó la ventana de Google. Permitila e intentá de nuevo.",
};

// Cerrar la ventana de Google es una decisión de la persona, no un error
const CANCELLED_CODES = [
    "auth/popup-closed-by-user",
    "auth/cancelled-popup-request",
];

// Devuelve el mensaje a mostrar, o "" si no hay nada que avisar
export const getAuthErrorMessage = (error: unknown): string => {
    if (!(error instanceof FirebaseError)) return DEFAULT_MESSAGE;
    if (CANCELLED_CODES.includes(error.code)) return "";

    return AUTH_ERROR_MESSAGES[error.code] ?? DEFAULT_MESSAGE;
};
